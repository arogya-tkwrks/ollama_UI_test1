# Ollama Chat Interface - Setup & Deployment Guide

A scalable ReactJS chat interface for Ollama LLM with real-time streaming, markdown rendering, and code snippet management.

## Architecture Overview

The application uses a **hybrid architecture** combining:

- **Frontend**: React 19 + Tailwind CSS + Shadcn UI (modern chat interface)
- **Express Backend**: tRPC API for authentication and database operations
- **FastAPI Service**: Handles Ollama LLM integration and streaming responses
- **Database**: MySQL with Drizzle ORM for chat history and user management

## Prerequisites

Before running the application, ensure you have:

1. **Node.js** (v18+) and pnpm
2. **Python 3.8+** for FastAPI service
3. **Ollama** running at `http://192.168.200.161:11434`
4. **MySQL database** (provided by Manus platform)

## Installation

### 1. Install Node Dependencies

```bash
cd /home/ubuntu/ollama-chat-app
pnpm install
```

### 2. Install Python Dependencies

```bash
pip3 install -r requirements.txt
```

### 3. Database Setup

Push the database schema:

```bash
pnpm db:push
```

This creates the following tables:
- `users` - User accounts and authentication
- `chat_sessions` - Conversation sessions
- `messages` - Chat message history
- `files` - File upload metadata
- `user_presence` - User online status

## Running the Application

### Development Mode

**Terminal 1 - Start Express Backend + React Frontend:**
```bash
cd /home/ubuntu/ollama-chat-app
pnpm dev
```

The application will be available at `http://localhost:3000`

**Terminal 2 - Start FastAPI Service:**
```bash
cd /home/ubuntu/ollama-chat-app
./start_ollama_service.sh
```

Or manually:
```bash
python3 -m uvicorn server.ollama_service:app --host 0.0.0.0 --port 8000 --reload
```

### Production Build

```bash
pnpm build
pnpm start
```

## API Endpoints

### Express Backend (tRPC)

All tRPC endpoints are under `/api/trpc`:

**Chat Operations:**
- `chat.createSession` - Create a new chat session
- `chat.getSessions` - Get all sessions for current user
- `chat.getMessages` - Get messages for a session
- `chat.sendMessage` - Save user message and prepare for streaming
- `chat.saveAssistantMessage` - Save assistant response
- `chat.updateSessionTitle` - Rename a session
- `chat.deleteSession` - Delete a session
- `chat.deleteMessage` - Delete a message

**File Operations:**
- `files.addFile` - Register uploaded file metadata
- `files.getUserFiles` - Get user's files
- `files.getSessionFiles` - Get files in a session
- `files.deleteFile` - Delete a file

**Authentication:**
- `auth.me` - Get current user info
- `auth.logout` - Logout current user

### FastAPI Service (Port 8000)

**Chat Endpoints:**
- `POST /chat` - Stream chat responses from Ollama
- `POST /chat/complete` - Non-streaming chat completion
- `GET /models` - List available Ollama models
- `GET /health` - Health check

**Request Example:**
```bash
curl -X POST http://localhost:8000/chat \
  -H "Content-Type: application/json" \
  -d '{
    "messages": [
      {"role": "user", "content": "Hello!"}
    ],
    "model": "llama2",
    "temperature": 0.7,
    "stream": true
  }'
```

## Features

### ✅ Implemented

- **User Authentication**: Manus OAuth with session management
- **Real-time Chat**: Streaming responses from Ollama with live updates
- **Chat History**: Persistent message storage with user isolation
- **Markdown Rendering**: Full markdown support with syntax highlighting
- **Code Snippets**: One-click copy button with visual feedback
- **Session Management**: Create, rename, and delete chat sessions
- **Responsive Design**: Mobile-friendly interface with dark theme
- **Electric Cyan Theme**: Modern UI with deep navy background (#0a1628) and electric cyan accents (#00c4ff)

### 🔄 In Progress

- File upload/download capabilities
- User presence indicators
- Advanced model selection

## Configuration

### Environment Variables

The following environment variables are automatically injected by Manus:

- `DATABASE_URL` - MySQL connection string
- `JWT_SECRET` - Session cookie signing secret
- `VITE_APP_ID` - OAuth application ID
- `OAUTH_SERVER_URL` - OAuth server URL
- `VITE_OAUTH_PORTAL_URL` - Login portal URL
- `VITE_APP_TITLE` - Application title
- `VITE_APP_LOGO` - Logo URL

### Ollama Configuration

Update the Ollama URL in `server/ollama_service.py`:

```python
OLLAMA_URL = "http://192.168.200.161:11434"
DEFAULT_MODEL = "llama2"  # Change default model as needed
```

## Database Schema

### Users Table
```sql
- id: int (primary key)
- openId: varchar (unique, OAuth ID)
- name: text
- email: varchar
- role: enum (user, admin)
- createdAt: timestamp
- updatedAt: timestamp
- lastSignedIn: timestamp
```

### Chat Sessions Table
```sql
- id: int (primary key)
- userId: int (foreign key)
- title: varchar
- createdAt: timestamp
- updatedAt: timestamp
```

### Messages Table
```sql
- id: int (primary key)
- sessionId: int (foreign key)
- userId: int (foreign key)
- role: enum (user, assistant)
- content: text
- isStreaming: enum (true, false)
- createdAt: timestamp
- updatedAt: timestamp
```

### Files Table
```sql
- id: int (primary key)
- userId: int (foreign key)
- sessionId: int (nullable, foreign key)
- fileName: varchar
- fileKey: varchar
- fileUrl: text
- mimeType: varchar
- fileSize: int
- createdAt: timestamp
```

## Troubleshooting

### Ollama Connection Issues

If you get "Cannot connect to Ollama" errors:

1. Verify Ollama is running:
   ```bash
   curl http://192.168.200.161:11434/api/tags
   ```

2. Check firewall rules allow connection to port 11434

3. Verify the correct Ollama URL in `server/ollama_service.py`

### Database Connection Issues

1. Verify `DATABASE_URL` environment variable is set
2. Check MySQL server is running
3. Run migrations: `pnpm db:push`

### FastAPI Service Not Starting

1. Check Python 3 is installed: `python3 --version`
2. Install dependencies: `pip3 install -r requirements.txt`
3. Check port 8000 is not in use: `lsof -i :8000`

## Performance Optimization

### Frontend
- Code splitting with Vite
- Lazy loading of chat components
- Optimistic UI updates for instant feedback
- Message virtualization for large chat histories

### Backend
- Connection pooling for database
- Streaming responses to reduce memory usage
- Request debouncing on client side
- Efficient SQL queries with indexes

## Security Considerations

1. **Authentication**: All chat endpoints require user authentication via tRPC
2. **User Isolation**: Messages and files are scoped to authenticated user
3. **HTTPS**: Deploy with SSL/TLS in production
4. **CORS**: Configure appropriate CORS policies
5. **Rate Limiting**: Implement rate limiting on FastAPI endpoints
6. **Input Validation**: All inputs validated on server side

## Deployment

### Using Manus Platform

1. Create a checkpoint: `webdev_save_checkpoint`
2. Click "Publish" button in Management UI
3. Configure custom domain in Settings → Domains
4. Enable SSL in Settings → General

### Manual Deployment

1. Build the application:
   ```bash
   pnpm build
   ```

2. Deploy to your server:
   ```bash
   scp -r dist/ user@server:/app/
   scp -r server/ user@server:/app/
   scp requirements.txt user@server:/app/
   ```

3. Start services:
   ```bash
   # Express backend
   NODE_ENV=production node dist/index.js
   
   # FastAPI service
   python3 -m uvicorn server.ollama_service:app --host 0.0.0.0 --port 8000
   ```

## Support & Documentation

- **Frontend Components**: See `client/src/components/`
- **Backend Procedures**: See `server/routers.ts`
- **Database Queries**: See `server/db.ts`
- **Ollama Integration**: See `server/ollama_service.py`

## License

MIT
