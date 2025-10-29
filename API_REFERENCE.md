# Ollama Chat Interface - API Reference

Complete API documentation for the Ollama Chat Interface application.

## Table of Contents

1. [Express Backend (tRPC)](#express-backend-trpc)
2. [FastAPI Service](#fastapi-service)
3. [Request/Response Examples](#requestresponse-examples)
4. [Error Handling](#error-handling)
5. [Authentication](#authentication)

---

## Express Backend (tRPC)

All tRPC endpoints are automatically type-safe and available at `/api/trpc`.

### Authentication Endpoints

#### `auth.me`
Get current authenticated user information.

**Type:** Query  
**Authentication:** Required  
**Parameters:** None

**Response:**
```typescript
{
  id: number;
  openId: string;
  name: string | null;
  email: string | null;
  role: "user" | "admin";
  createdAt: Date;
  updatedAt: Date;
  lastSignedIn: Date;
}
```

**Example:**
```typescript
const { data: user } = trpc.auth.me.useQuery();
```

---

#### `auth.logout`
Logout the current user and clear session.

**Type:** Mutation  
**Authentication:** Required  
**Parameters:** None

**Response:**
```typescript
{
  success: boolean;
}
```

**Example:**
```typescript
const logout = trpc.auth.logout.useMutation();
await logout.mutateAsync();
```

---

### Chat Endpoints

#### `chat.createSession`
Create a new chat session for the current user.

**Type:** Mutation  
**Authentication:** Required  
**Parameters:** None

**Response:**
```typescript
{
  id: number;
  userId: number;
  title: string;
  createdAt: Date;
  updatedAt: Date;
}
```

**Example:**
```typescript
const createSession = trpc.chat.createSession.useMutation();
const session = await createSession.mutateAsync();
```

---

#### `chat.getSessions`
Get all chat sessions for the current user.

**Type:** Query  
**Authentication:** Required  
**Parameters:** None

**Response:**
```typescript
Array<{
  id: number;
  userId: number;
  title: string;
  createdAt: Date;
  updatedAt: Date;
}>
```

**Example:**
```typescript
const { data: sessions } = trpc.chat.getSessions.useQuery();
```

---

#### `chat.getMessages`
Get all messages in a specific chat session.

**Type:** Query  
**Authentication:** Required  
**Parameters:**
```typescript
{
  sessionId: number;
}
```

**Response:**
```typescript
Array<{
  id: number;
  sessionId: number;
  userId: number;
  role: "user" | "assistant";
  content: string;
  isStreaming: boolean;
  createdAt: Date;
  updatedAt: Date;
}>
```

**Example:**
```typescript
const { data: messages } = trpc.chat.getMessages.useQuery({
  sessionId: 1
});
```

---

#### `chat.sendMessage`
Save a user message to the database.

**Type:** Mutation  
**Authentication:** Required  
**Parameters:**
```typescript
{
  sessionId: number;
  content: string;
}
```

**Response:**
```typescript
{
  messageId: number;
  sessionId: number;
  content: string;
  role: "user";
  createdAt: Date;
}
```

**Example:**
```typescript
const sendMessage = trpc.chat.sendMessage.useMutation();
const message = await sendMessage.mutateAsync({
  sessionId: 1,
  content: "Hello, how are you?"
});
```

---

#### `chat.saveAssistantMessage`
Save an assistant response message to the database.

**Type:** Mutation  
**Authentication:** Required  
**Parameters:**
```typescript
{
  sessionId: number;
  content: string;
}
```

**Response:**
```typescript
{
  messageId: number;
  sessionId: number;
  content: string;
  role: "assistant";
  createdAt: Date;
}
```

**Example:**
```typescript
const saveAssistant = trpc.chat.saveAssistantMessage.useMutation();
const message = await saveAssistant.mutateAsync({
  sessionId: 1,
  content: "I'm doing great, thank you for asking!"
});
```

---

#### `chat.updateSessionTitle`
Rename a chat session.

**Type:** Mutation  
**Authentication:** Required  
**Parameters:**
```typescript
{
  sessionId: number;
  title: string;
}
```

**Response:**
```typescript
{
  success: boolean;
  sessionId: number;
  newTitle: string;
}
```

**Example:**
```typescript
const updateTitle = trpc.chat.updateSessionTitle.useMutation();
await updateTitle.mutateAsync({
  sessionId: 1,
  title: "Project Discussion"
});
```

---

#### `chat.deleteSession`
Delete a chat session and all its messages.

**Type:** Mutation  
**Authentication:** Required  
**Parameters:**
```typescript
{
  sessionId: number;
}
```

**Response:**
```typescript
{
  success: boolean;
  deletedSessionId: number;
}
```

**Example:**
```typescript
const deleteSession = trpc.chat.deleteSession.useMutation();
await deleteSession.mutateAsync({ sessionId: 1 });
```

---

#### `chat.deleteMessage`
Delete a specific message from a session.

**Type:** Mutation  
**Authentication:** Required  
**Parameters:**
```typescript
{
  messageId: number;
}
```

**Response:**
```typescript
{
  success: boolean;
  deletedMessageId: number;
}
```

**Example:**
```typescript
const deleteMessage = trpc.chat.deleteMessage.useMutation();
await deleteMessage.mutateAsync({ messageId: 42 });
```

---

### File Endpoints

#### `files.addFile`
Register a file upload in the database.

**Type:** Mutation  
**Authentication:** Required  
**Parameters:**
```typescript
{
  fileName: string;
  fileKey: string;
  fileUrl: string;
  mimeType: string;
  fileSize: number;
  sessionId?: number;
}
```

**Response:**
```typescript
{
  fileId: number;
  success: boolean;
  fileName: string;
  fileUrl: string;
}
```

**Example:**
```typescript
const addFile = trpc.files.addFile.useMutation();
const file = await addFile.mutateAsync({
  fileName: "document.pdf",
  fileKey: "1234567890-document.pdf",
  fileUrl: "https://storage.example.com/1234567890-document.pdf",
  mimeType: "application/pdf",
  fileSize: 1024000,
  sessionId: 1
});
```

---

#### `files.getUserFiles`
Get all files uploaded by the current user.

**Type:** Query  
**Authentication:** Required  
**Parameters:** None

**Response:**
```typescript
Array<{
  id: number;
  userId: number;
  sessionId: number | null;
  fileName: string;
  fileKey: string;
  fileUrl: string;
  mimeType: string;
  fileSize: number;
  createdAt: Date;
}>
```

**Example:**
```typescript
const { data: files } = trpc.files.getUserFiles.useQuery();
```

---

#### `files.getSessionFiles`
Get all files uploaded in a specific session.

**Type:** Query  
**Authentication:** Required  
**Parameters:**
```typescript
{
  sessionId: number;
}
```

**Response:**
```typescript
Array<{
  id: number;
  userId: number;
  sessionId: number;
  fileName: string;
  fileKey: string;
  fileUrl: string;
  mimeType: string;
  fileSize: number;
  createdAt: Date;
}>
```

**Example:**
```typescript
const { data: files } = trpc.files.getSessionFiles.useQuery({
  sessionId: 1
});
```

---

#### `files.deleteFile`
Delete a file and its metadata.

**Type:** Mutation  
**Authentication:** Required  
**Parameters:**
```typescript
{
  fileId: number;
}
```

**Response:**
```typescript
{
  success: boolean;
  deletedFileId: number;
}
```

**Example:**
```typescript
const deleteFile = trpc.files.deleteFile.useMutation();
await deleteFile.mutateAsync({ fileId: 5 });
```

---

## FastAPI Service

The FastAPI service runs on port 8000 and handles Ollama LLM integration.

### Base URL
```
http://localhost:8000
```

### Endpoints

#### Health Check
Check if the Ollama service is available.

**Endpoint:** `GET /health`  
**Parameters:** None

**Response:**
```json
{
  "status": "healthy",
  "ollama_url": "http://192.168.200.161:11434"
}
```

**Example:**
```bash
curl http://localhost:8000/health
```

---

#### List Models
Get all available Ollama models.

**Endpoint:** `GET /models`  
**Parameters:** None

**Response:**
```json
{
  "models": [
    {
      "name": "llama2:latest",
      "modified_at": "2024-10-29T10:30:00Z",
      "size": 3825922048
    },
    {
      "name": "mistral:latest",
      "modified_at": "2024-10-28T15:45:00Z",
      "size": 4109338624
    }
  ]
}
```

**Example:**
```bash
curl http://localhost:8000/models
```

---

#### Stream Chat
Stream responses from Ollama in real-time.

**Endpoint:** `POST /chat`  
**Content-Type:** `application/json`

**Request Body:**
```json
{
  "messages": [
    {
      "role": "user",
      "content": "What is the capital of France?"
    }
  ],
  "model": "llama2",
  "temperature": 0.7,
  "top_p": 0.9,
  "stream": true
}
```

**Response:** Streaming NDJSON (newline-delimited JSON)
```json
{"model":"llama2","created_at":"2024-10-29T10:30:00Z","message":{"role":"assistant","content":"The"},"done":false}
{"model":"llama2","created_at":"2024-10-29T10:30:01Z","message":{"role":"assistant","content":" capital"},"done":false}
{"model":"llama2","created_at":"2024-10-29T10:30:02Z","message":{"role":"assistant","content":" of"},"done":false}
...
{"model":"llama2","created_at":"2024-10-29T10:30:05Z","message":{"role":"assistant","content":"Paris"},"done":true}
```

**Example:**
```bash
curl -X POST http://localhost:8000/chat \
  -H "Content-Type: application/json" \
  -d '{
    "messages": [{"role": "user", "content": "Hello!"}],
    "model": "llama2",
    "temperature": 0.7,
    "stream": true
  }'
```

---

#### Non-streaming Chat
Get a complete response from Ollama.

**Endpoint:** `POST /chat/complete`  
**Content-Type:** `application/json`

**Request Body:**
```json
{
  "messages": [
    {
      "role": "user",
      "content": "What is 2 + 2?"
    }
  ],
  "model": "llama2",
  "temperature": 0.7,
  "top_p": 0.9,
  "stream": false
}
```

**Response:**
```json
{
  "model": "llama2",
  "created_at": "2024-10-29T10:30:00Z",
  "message": {
    "role": "assistant",
    "content": "2 + 2 = 4"
  },
  "done": true
}
```

**Example:**
```bash
curl -X POST http://localhost:8000/chat/complete \
  -H "Content-Type: application/json" \
  -d '{
    "messages": [{"role": "user", "content": "Hello!"}],
    "model": "llama2",
    "temperature": 0.7,
    "stream": false
  }'
```

---

#### Generate Embeddings
Generate embeddings for text using Ollama.

**Endpoint:** `POST /embeddings`  
**Content-Type:** `application/json`

**Request Body:**
```json
{
  "prompt": "The quick brown fox jumps over the lazy dog",
  "model": "llama2"
}
```

**Response:**
```json
{
  "embedding": [0.123, -0.456, 0.789, ...],
  "model": "llama2"
}
```

**Example:**
```bash
curl -X POST http://localhost:8000/embeddings \
  -H "Content-Type: application/json" \
  -d '{
    "prompt": "Hello world",
    "model": "llama2"
  }'
```

---

## Request/Response Examples

### Complete Chat Flow

#### 1. Create a new session
```typescript
const createSession = trpc.chat.createSession.useMutation();
const session = await createSession.mutateAsync();
// Returns: { id: 1, title: "New Chat", ... }
```

#### 2. Send user message
```typescript
const sendMessage = trpc.chat.sendMessage.useMutation();
const userMsg = await sendMessage.mutateAsync({
  sessionId: 1,
  content: "What is machine learning?"
});
// Returns: { messageId: 1, content: "What is machine learning?", role: "user" }
```

#### 3. Stream response from Ollama
```typescript
const response = await fetch('http://localhost:8000/chat', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    messages: [
      { role: "user", content: "What is machine learning?" }
    ],
    model: "llama2",
    stream: true
  })
});

const reader = response.body.getReader();
let fullResponse = "";

while (true) {
  const { done, value } = await reader.read();
  if (done) break;
  
  const text = new TextDecoder().decode(value);
  const lines = text.split('\n');
  
  for (const line of lines) {
    if (line) {
      const data = JSON.parse(line);
      fullResponse += data.message.content;
      // Update UI with streaming content
    }
  }
}
```

#### 4. Save assistant response
```typescript
const saveAssistant = trpc.chat.saveAssistantMessage.useMutation();
const assistantMsg = await saveAssistant.mutateAsync({
  sessionId: 1,
  content: fullResponse
});
// Returns: { messageId: 2, content: "Machine learning is...", role: "assistant" }
```

#### 5. Get all messages
```typescript
const { data: messages } = trpc.chat.getMessages.useQuery({
  sessionId: 1
});
// Returns array of all messages in the session
```

---

## Error Handling

### tRPC Errors

All tRPC endpoints return typed errors:

```typescript
try {
  await trpc.chat.sendMessage.mutateAsync({
    sessionId: 1,
    content: "Hello"
  });
} catch (error) {
  if (error.data?.code === 'UNAUTHORIZED') {
    // User not authenticated
  } else if (error.data?.code === 'FORBIDDEN') {
    // User doesn't have permission
  } else if (error.data?.code === 'NOT_FOUND') {
    // Resource not found
  } else {
    // Other error
    console.error(error.message);
  }
}
```

### FastAPI Errors

FastAPI endpoints return HTTP status codes:

```
200 OK - Success
400 Bad Request - Invalid input
401 Unauthorized - Missing authentication
403 Forbidden - Insufficient permissions
404 Not Found - Resource not found
500 Internal Server Error - Server error
503 Service Unavailable - Ollama not accessible
```

**Error Response:**
```json
{
  "detail": "Error message describing what went wrong"
}
```

---

## Authentication

### Session-based Authentication

The application uses Manus OAuth with session cookies.

#### Login Flow
1. User clicks "Sign In"
2. Redirected to Manus OAuth portal
3. User authenticates
4. OAuth callback creates session
5. Session cookie stored in browser

#### Protected Endpoints
All tRPC endpoints except `auth.me` and `auth.logout` require authentication.

```typescript
// This will fail if user is not authenticated
const { data } = trpc.chat.getSessions.useQuery();
```

#### Getting Current User
```typescript
const { data: user } = trpc.auth.me.useQuery();

if (user) {
  console.log(`Logged in as ${user.name}`);
} else {
  console.log("Not authenticated");
}
```

#### Logout
```typescript
const logout = trpc.auth.logout.useMutation();
await logout.mutateAsync();
// Session cleared, user redirected to home
```

---

## Rate Limiting

Currently not implemented but recommended for production:

```python
# In server/ollama_service.py
from slowapi import Limiter
from slowapi.util import get_remote_address

limiter = Limiter(key_func=get_remote_address)

@app.post("/chat")
@limiter.limit("10/minute")
async def chat(request: ChatRequest):
    # Limited to 10 requests per minute
    ...
```

---

## Pagination

Not currently implemented. For large datasets, consider:

```typescript
// Future implementation
trpc.chat.getMessages.useQuery({
  sessionId: 1,
  limit: 50,
  offset: 0
});
```

---

## Versioning

Current API version: **1.0.0**

No breaking changes planned. New features will be added with backward compatibility.

---

**Last Updated:** October 29, 2025
