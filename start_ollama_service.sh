#!/bin/bash

# Ollama Chat Service Startup Script
# This script starts the FastAPI service that integrates with Ollama

set -e

echo "Starting Ollama Chat FastAPI Service..."
echo "========================================"

# Check if Python is available
if ! command -v python3 &> /dev/null; then
    echo "Error: Python 3 is not installed"
    exit 1
fi

# Check if FastAPI dependencies are installed
echo "Checking dependencies..."
python3 -c "import fastapi; import uvicorn; import httpx" 2>/dev/null || {
    echo "Installing dependencies..."
    pip3 install -r requirements.txt
}

# Check if Ollama is accessible
echo "Checking Ollama connectivity..."
if ! curl -s http://192.168.200.161:11434/api/tags > /dev/null 2>&1; then
    echo "Warning: Cannot connect to Ollama at http://192.168.200.161:11434"
    echo "Make sure Ollama is running on that address"
fi

# Start the FastAPI service
echo "Starting FastAPI service on port 8000..."
echo "========================================"
python3 -m uvicorn server.ollama_service:app --host 0.0.0.0 --port 8000 --reload

