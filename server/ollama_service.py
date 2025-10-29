"""
FastAPI service for Ollama LLM integration
Handles streaming responses and chat operations
"""

from fastapi import FastAPI, HTTPException, BackgroundTasks
from fastapi.responses import StreamingResponse
from pydantic import BaseModel
from typing import List, Optional
import httpx
import json
import logging
from datetime import datetime

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# FastAPI app
app = FastAPI(title="Ollama Chat Service")

# Configuration
OLLAMA_URL = "http://192.168.200.161:11434"
DEFAULT_MODEL = "deepseek-v2:16b"  # Default model, can be changed
TIMEOUT = 300  # 5 minutes timeout for streaming

# Request/Response Models
class Message(BaseModel):
    role: str  # "user" or "assistant"
    content: str

class ChatRequest(BaseModel):
    messages: List[Message]
    model: Optional[str] = DEFAULT_MODEL
    temperature: Optional[float] = 0.7
    top_p: Optional[float] = 0.9
    stream: Optional[bool] = True

class ChatResponse(BaseModel):
    model: str
    created_at: str
    message: Message
    done: bool

class ModelInfo(BaseModel):
    name: str
    modified_at: str
    size: int

class ModelsResponse(BaseModel):
    models: List[ModelInfo]

# Health check endpoint
@app.get("/health")
async def health_check():
    """Check if Ollama service is available"""
    try:
        async with httpx.AsyncClient(timeout=10) as client:
            response = await client.get(f"{OLLAMA_URL}/api/tags")
            if response.status_code == 200:
                return {"status": "healthy", "ollama_url": OLLAMA_URL}
            else:
                return {"status": "unhealthy", "error": "Ollama service not responding"}
    except Exception as e:
        logger.error(f"Health check failed: {str(e)}")
        return {"status": "unhealthy", "error": str(e)}

# List available models
@app.get("/models")
async def list_models():
    """Get list of available Ollama models"""
    try:
        async with httpx.AsyncClient(timeout=10) as client:
            response = await client.get(f"{OLLAMA_URL}/api/tags")
            if response.status_code == 200:
                data = response.json()
                return {
                    "models": [
                        {
                            "name": model.get("name", "unknown"),
                            "modified_at": model.get("modified_at", ""),
                            "size": model.get("size", 0)
                        }
                        for model in data.get("models", [])
                    ]
                }
            else:
                raise HTTPException(status_code=503, detail="Ollama service unavailable")
    except httpx.RequestError as e:
        logger.error(f"Failed to connect to Ollama: {str(e)}")
        raise HTTPException(status_code=503, detail="Cannot connect to Ollama service")
    except Exception as e:
        logger.error(f"Error listing models: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))

# Chat endpoint with streaming
@app.post("/chat")
async def chat(request: ChatRequest):
    """
    Chat endpoint with streaming support
    Streams responses from Ollama as they are generated
    """
    try:
        # Prepare messages for Ollama API
        messages = [
            {"role": msg.role, "content": msg.content}
            for msg in request.messages
        ]

        # Create streaming request to Ollama
        async def generate():
            try:
                async with httpx.AsyncClient(timeout=TIMEOUT) as client:
                    async with client.stream(
                        "POST",
                        f"{OLLAMA_URL}/api/chat",
                        json={
                            "model": request.model,
                            "messages": messages,
                            "temperature": request.temperature,
                            "top_p": request.top_p,
                            "stream": True,
                        },
                    ) as response:
                        if response.status_code != 200:
                            error_text = await response.atext()
                            logger.error(f"Ollama error: {error_text}")
                            yield json.dumps({
                                "error": f"Ollama service error: {response.status_code}",
                                "details": error_text
                            }).encode() + b"\n"
                            return

                        # Stream the response line by line
                        async for line in response.aiter_lines():
                            if line:
                                try:
                                    data = json.loads(line)
                                    # Yield each chunk as JSON
                                    yield json.dumps(data).encode() + b"\n"
                                except json.JSONDecodeError:
                                    logger.warning(f"Failed to parse JSON: {line}")
                                    continue
            except httpx.RequestError as e:
                logger.error(f"Request error during streaming: {str(e)}")
                yield json.dumps({
                    "error": "Connection error",
                    "details": str(e)
                }).encode() + b"\n"
            except Exception as e:
                logger.error(f"Error during streaming: {str(e)}")
                yield json.dumps({
                    "error": "Streaming error",
                    "details": str(e)
                }).encode() + b"\n"

        return StreamingResponse(
            generate(),
            media_type="application/x-ndjson"
        )

    except Exception as e:
        logger.error(f"Chat endpoint error: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))

# Non-streaming chat endpoint (for simple requests)
@app.post("/chat/complete")
async def chat_complete(request: ChatRequest):
    """
    Non-streaming chat endpoint
    Waits for complete response before returning
    """
    try:
        messages = [
            {"role": msg.role, "content": msg.content}
            for msg in request.messages
        ]

        async with httpx.AsyncClient(timeout=TIMEOUT) as client:
            response = await client.post(
                f"{OLLAMA_URL}/api/chat",
                json={
                    "model": request.model,
                    "messages": messages,
                    "temperature": request.temperature,
                    "top_p": request.top_p,
                    "stream": False,
                },
            )

            if response.status_code == 200:
                data = response.json()
                return {
                    "model": data.get("model"),
                    "created_at": data.get("created_at"),
                    "message": data.get("message"),
                    "done": data.get("done", True)
                }
            else:
                logger.error(f"Ollama error: {response.text}")
                raise HTTPException(
                    status_code=response.status_code,
                    detail="Ollama service error"
                )

    except httpx.RequestError as e:
        logger.error(f"Failed to connect to Ollama: {str(e)}")
        raise HTTPException(status_code=503, detail="Cannot connect to Ollama service")
    except Exception as e:
        logger.error(f"Error in chat_complete: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))

# Embedding endpoint (for future use)
@app.post("/embeddings")
async def get_embeddings(request: dict):
    """
    Generate embeddings for text using Ollama
    """
    try:
        prompt = request.get("prompt")
        model = request.get("model", DEFAULT_MODEL)

        if not prompt:
            raise HTTPException(status_code=400, detail="Prompt is required")

        async with httpx.AsyncClient(timeout=TIMEOUT) as client:
            response = await client.post(
                f"{OLLAMA_URL}/api/embeddings",
                json={
                    "model": model,
                    "prompt": prompt,
                },
            )

            if response.status_code == 200:
                return response.json()
            else:
                raise HTTPException(
                    status_code=response.status_code,
                    detail="Failed to generate embeddings"
                )

    except httpx.RequestError as e:
        logger.error(f"Failed to connect to Ollama: {str(e)}")
        raise HTTPException(status_code=503, detail="Cannot connect to Ollama service")
    except Exception as e:
        logger.error(f"Error generating embeddings: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
