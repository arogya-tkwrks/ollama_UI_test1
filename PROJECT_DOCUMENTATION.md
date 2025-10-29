# Ollama Chat Interface - Complete Project Documentation

## Table of Contents

1. [Project Overview](#project-overview)
2. [Architecture](#architecture)
3. [Technology Stack](#technology-stack)
4. [Directory Structure](#directory-structure)
5. [Installation & Setup](#installation--setup)
6. [Running the Application](#running-the-application)
7. [API Documentation](#api-documentation)
8. [Database Schema](#database-schema)
9. [Frontend Components](#frontend-components)
10. [Backend Implementation](#backend-implementation)
11. [Configuration](#configuration)
12. [Deployment Guide](#deployment-guide)
13. [Troubleshooting](#troubleshooting)
14. [Performance & Security](#performance--security)
15. [Future Enhancements](#future-enhancements)

---

## Project Overview

**Ollama Chat Interface** is a scalable, production-ready chat application that integrates with Ollama LLM for real-time AI conversations. The application features a modern React frontend with a dark theme (deep navy #0a1628 and electric cyan #00c4ff), persistent chat history, markdown rendering with syntax highlighting, and file upload/download capabilities.

### Key Features

- ✅ **User Authentication**: Manus OAuth with secure session management
- ✅ **Real-time Chat**: Streaming responses from Ollama with live message updates
- ✅ **Chat History**: Persistent message storage with user-specific data isolation
- ✅ **Markdown Support**: Full markdown rendering with syntax highlighting for code blocks
- ✅ **Code Snippet Management**: One-click copy button with visual feedback
- ✅ **Session Management**: Create, rename, and delete chat sessions
- ✅ **File Operations**: Upload and download documents for LLM interaction
- ✅ **Responsive Design**: Mobile-friendly interface with dark theme
- ✅ **Modern UI**: Electric cyan accents on deep navy background

---

## Architecture

### Hybrid Architecture

The application uses a **hybrid architecture** with three main components:

```
┌─────────────────────────────────────────────────────────────┐
│                     React Frontend                          │
│         (React 19 + TypeScript + Tailwind CSS)             │
│  - Chat interface with real-time message updates           │
│  - Markdown rendering with code highlighting              │
│  - File upload/download UI                                 │
│  - Session management sidebar                             │
└────────────────────┬────────────────────────────────────────┘
                     │
         ┌───────────┴──────────┐
         │                      │
┌────────▼──────────┐   ┌──────▼────────────┐
│  Express Backend  │   │  FastAPI Service  │
│  (tRPC API)       │   │  (Ollama Stream)  │
│ - Auth & Sessions │   │ - LLM Integration │
│ - Chat History    │   │ - Streaming Resp  │
│ - File Metadata   │   │ - Model Selection │
└────────┬──────────┘   └──────┬────────────┘
         │                      │
         └───────────┬──────────┘
                     │
         ┌───────────▼──────────┐
         │  MySQL Database      │
         │  (Drizzle ORM)       │
         │ - Users              │
         │ - Chat Sessions      │
         │ - Messages           │
         │ - Files              │
         └──────────────────────┘
```

### Data Flow

1. **User sends message** → React frontend
2. **Frontend calls tRPC** → Express backend saves message
3. **Backend calls FastAPI** → Ollama streaming service
4. **FastAPI streams response** → Frontend displays in real-time
5. **Frontend saves response** → Express backend persists to database

---

## Technology Stack

### Frontend
- **React 19** - UI framework with hooks
- **TypeScript** - Type-safe development
- **Tailwind CSS 4** - Utility-first styling
- **Shadcn UI** - Pre-built accessible components
- **Vite** - Fast build tool and dev server
- **Wouter** - Lightweight routing
- **tRPC** - Type-safe API client

### Backend
- **Express.js** - HTTP server and routing
- **tRPC 11** - Type-safe RPC framework
- **Drizzle ORM** - Type-safe database queries
- **MySQL 2** - Database driver
- **FastAPI** - Python async web framework
- **Uvicorn** - ASGI server for FastAPI
- **httpx** - Async HTTP client for Ollama

### Database
- **MySQL** - Relational database
- **Drizzle ORM** - TypeScript ORM with migrations

### DevOps
- **Docker** - Containerization (optional)
- **Node.js** - JavaScript runtime
- **Python 3.8+** - FastAPI runtime

---

## Directory Structure

```
ollama-chat-app/
├── client/                          # React Frontend
│   ├── public/                      # Static assets
│   ├── src/
│   │   ├── components/              # Reusable UI components
│   │   │   ├── ChatSidebar.tsx      # Session list sidebar
│   │   │   ├── MessageBubble.tsx    # Message display
│   │   │   ├── CodeBlock.tsx        # Code snippet display
│   │   │   ├── MarkdownRenderer.tsx # Markdown parser
│   │   │   ├── FileUpload.tsx       # File upload form
│   │   │   ├── FileList.tsx         # File list display
│   │   │   └── ui/                  # Shadcn UI components
│   │   ├── pages/
│   │   │   ├── Home.tsx             # Landing page
│   │   │   ├── Chat.tsx             # Main chat interface
│   │   │   └── NotFound.tsx         # 404 page
│   │   ├── contexts/                # React contexts
│   │   ├── hooks/                   # Custom hooks
│   │   ├── lib/
│   │   │   └── trpc.ts              # tRPC client setup
│   │   ├── App.tsx                  # Main app component
│   │   ├── main.tsx                 # Entry point
│   │   └── index.css                # Global styles
│   ├── index.html                   # HTML template
│   └── vite.config.ts               # Vite configuration
│
├── server/                          # Express Backend
│   ├── _core/                       # Framework internals
│   │   ├── index.ts                 # Server setup
│   │   ├── trpc.ts                  # tRPC router setup
│   │   ├── context.ts               # Request context
│   │   ├── cookies.ts               # Session management
│   │   └── env.ts                   # Environment config
│   ├── routers.ts                   # tRPC procedures
│   ├── db.ts                        # Database queries
│   ├── storage.ts                   # S3 file storage
│   └── ollama_service.py            # FastAPI Ollama integration
│
├── drizzle/                         # Database
│   ├── schema.ts                    # Table definitions
│   └── migrations/                  # Migration files
│
├── shared/                          # Shared code
│   └── const.ts                     # Constants
│
├── storage/                         # S3 helpers
│   └── index.ts                     # Storage utilities
│
├── SETUP.md                         # Setup & deployment guide
├── userGuide.md                     # User guide
├── PROJECT_DOCUMENTATION.md         # This file
├── package.json                     # Node dependencies
├── requirements.txt                 # Python dependencies
├── tsconfig.json                    # TypeScript config
├── drizzle.config.ts                # Drizzle config
├── vite.config.ts                   # Vite config
└── start_ollama_service.sh          # FastAPI startup script
```

---

## Installation & Setup

### Prerequisites

- Node.js v18+ and pnpm
- Python 3.8+
- MySQL database (provided by Manus)
- Ollama running at `http://192.168.200.161:11434`

### Step 1: Install Dependencies

```bash
# Node dependencies
cd /home/ubuntu/ollama-chat-app
pnpm install

# Python dependencies
pip3 install -r requirements.txt
```

### Step 2: Database Setup

```bash
# Push schema to database
pnpm db:push
```

This creates tables:
- `users` - User accounts
- `chat_sessions` - Conversation sessions
- `messages` - Chat messages
- `files` - File metadata
- `user_presence` - Online status

### Step 3: Environment Configuration

Environment variables are automatically injected by Manus:
- `DATABASE_URL` - MySQL connection
- `JWT_SECRET` - Session signing key
- `VITE_APP_ID` - OAuth app ID
- `OAUTH_SERVER_URL` - OAuth endpoint
- `VITE_OAUTH_PORTAL_URL` - Login portal

---

## Running the Application

### Development Mode

**Terminal 1 - Start Express + React:**
```bash
cd /home/ubuntu/ollama-chat-app
pnpm dev
```
Available at `http://localhost:3000`

**Terminal 2 - Start FastAPI Service:**
```bash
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

---

## API Documentation

### tRPC Endpoints (Express Backend)

All endpoints under `/api/trpc` with automatic type checking.

#### Chat Operations

**Create Session**
```typescript
trpc.chat.createSession.useMutation()
// Input: none
// Output: { id: number, title: string, createdAt: Date }
```

**Get Sessions**
```typescript
trpc.chat.getSessions.useQuery()
// Output: Array<{ id, title, createdAt, updatedAt }>
```

**Get Messages**
```typescript
trpc.chat.getMessages.useQuery({ sessionId: number })
// Output: Array<{ id, role, content, createdAt }>
```

**Send Message**
```typescript
trpc.chat.sendMessage.useMutation()
// Input: { sessionId: number, content: string }
// Output: { messageId: number }
```

**Save Assistant Message**
```typescript
trpc.chat.saveAssistantMessage.useMutation()
// Input: { sessionId: number, content: string }
// Output: { messageId: number }
```

**Update Session Title**
```typescript
trpc.chat.updateSessionTitle.useMutation()
// Input: { sessionId: number, title: string }
// Output: { success: boolean }
```

**Delete Session**
```typescript
trpc.chat.deleteSession.useMutation()
// Input: { sessionId: number }
// Output: { success: boolean }
```

#### File Operations

**Add File**
```typescript
trpc.files.addFile.useMutation()
// Input: { fileName, fileKey, fileUrl, mimeType, fileSize, sessionId? }
// Output: { fileId: number, success: boolean }
```

**Get User Files**
```typescript
trpc.files.getUserFiles.useQuery()
// Output: Array<{ id, fileName, fileUrl, mimeType, fileSize }>
```

**Get Session Files**
```typescript
trpc.files.getSessionFiles.useQuery({ sessionId: number })
// Output: Array<{ id, fileName, fileUrl, mimeType, fileSize }>
```

**Delete File**
```typescript
trpc.files.deleteFile.useMutation()
// Input: { fileId: number }
// Output: { success: boolean }
```

#### Authentication

**Get Current User**
```typescript
trpc.auth.me.useQuery()
// Output: { id, openId, name, email, role, createdAt }
```

**Logout**
```typescript
trpc.auth.logout.useMutation()
// Output: { success: boolean }
```

### FastAPI Endpoints (Ollama Service)

Running on port 8000.

**Stream Chat Response**
```bash
POST /chat
Content-Type: application/json

{
  "messages": [
    {"role": "user", "content": "Hello!"}
  ],
  "model": "llama2",
  "temperature": 0.7,
  "stream": true
}
```

**Non-streaming Completion**
```bash
POST /chat/complete
Content-Type: application/json

{
  "messages": [...],
  "model": "llama2",
  "temperature": 0.7
}
```

**List Models**
```bash
GET /models
```

**Health Check**
```bash
GET /health
```

---

## Database Schema

### Users Table
```sql
CREATE TABLE users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  openId VARCHAR(64) UNIQUE NOT NULL,
  name TEXT,
  email VARCHAR(320),
  loginMethod VARCHAR(64),
  role ENUM('user', 'admin') DEFAULT 'user',
  createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  lastSignedIn TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

### Chat Sessions Table
```sql
CREATE TABLE chat_sessions (
  id INT AUTO_INCREMENT PRIMARY KEY,
  userId INT NOT NULL,
  title VARCHAR(255) DEFAULT 'New Chat',
  createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (userId) REFERENCES users(id) ON DELETE CASCADE
);
```

### Messages Table
```sql
CREATE TABLE messages (
  id INT AUTO_INCREMENT PRIMARY KEY,
  sessionId INT NOT NULL,
  userId INT NOT NULL,
  role ENUM('user', 'assistant') NOT NULL,
  content LONGTEXT NOT NULL,
  isStreaming BOOLEAN DEFAULT FALSE,
  createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (sessionId) REFERENCES chat_sessions(id) ON DELETE CASCADE,
  FOREIGN KEY (userId) REFERENCES users(id) ON DELETE CASCADE
);
```

### Files Table
```sql
CREATE TABLE files (
  id INT AUTO_INCREMENT PRIMARY KEY,
  userId INT NOT NULL,
  sessionId INT,
  fileName VARCHAR(255) NOT NULL,
  fileKey VARCHAR(255) NOT NULL,
  fileUrl TEXT NOT NULL,
  mimeType VARCHAR(100),
  fileSize INT,
  createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (userId) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (sessionId) REFERENCES chat_sessions(id) ON DELETE SET NULL
);
```

### User Presence Table
```sql
CREATE TABLE user_presence (
  id INT AUTO_INCREMENT PRIMARY KEY,
  userId INT UNIQUE NOT NULL,
  isOnline BOOLEAN DEFAULT TRUE,
  lastSeen TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (userId) REFERENCES users(id) ON DELETE CASCADE
);
```

---

## Frontend Components

### Core Components

#### Chat.tsx
Main chat interface component. Features:
- Message list with auto-scroll
- Real-time message updates
- File upload/download
- Session management
- Input field with keyboard shortcuts

#### ChatSidebar.tsx
Session management sidebar. Features:
- List all user sessions
- Create new chat
- Delete sessions
- Switch between sessions
- Session title display

#### MessageBubble.tsx
Individual message display. Features:
- Role-based styling (user vs assistant)
- Markdown rendering
- Timestamp display
- Message actions (delete, copy)

#### MarkdownRenderer.tsx
Markdown parser and renderer. Supports:
- **Bold** text
- *Italic* text
- `Inline code`
- [Links](url)
- Code blocks with syntax highlighting

#### CodeBlock.tsx
Code snippet display. Features:
- Language detection
- Syntax highlighting
- Copy button with feedback
- Line numbers (optional)

#### FileUpload.tsx
File upload component. Features:
- File selection
- Size validation (max 50MB)
- Upload progress
- Error handling
- File type filtering

#### FileList.tsx
File management component. Features:
- Display uploaded files
- Download files
- Delete files
- File size display
- Metadata display

---

## Backend Implementation

### tRPC Router (server/routers.ts)

```typescript
export const appRouter = router({
  auth: router({
    me: publicProcedure.query(...),
    logout: publicProcedure.mutation(...),
  }),
  chat: router({
    createSession: protectedProcedure.mutation(...),
    getSessions: protectedProcedure.query(...),
    getMessages: protectedProcedure.query(...),
    sendMessage: protectedProcedure.mutation(...),
    saveAssistantMessage: protectedProcedure.mutation(...),
    updateSessionTitle: protectedProcedure.mutation(...),
    deleteSession: protectedProcedure.mutation(...),
    deleteMessage: protectedProcedure.mutation(...),
  }),
  files: router({
    addFile: protectedProcedure.mutation(...),
    getUserFiles: protectedProcedure.query(...),
    getSessionFiles: protectedProcedure.query(...),
    deleteFile: protectedProcedure.mutation(...),
  }),
});
```

### Database Queries (server/db.ts)

Helper functions for database operations:
- `upsertUser()` - Create or update user
- `getUserByOpenId()` - Get user by OAuth ID
- `createSession()` - Create new chat session
- `getSessions()` - Get user's sessions
- `getMessages()` - Get session messages
- `addMessage()` - Save message
- `deleteSession()` - Delete session
- `addFile()` - Save file metadata
- `getUserFiles()` - Get user's files
- `deleteFile()` - Delete file

### Ollama Integration (server/ollama_service.py)

FastAPI service for Ollama integration:

```python
from fastapi import FastAPI, HTTPException
from fastapi.responses import StreamingResponse
import httpx

app = FastAPI()
OLLAMA_URL = "http://192.168.200.161:11434"

@app.post("/chat")
async def chat(request: ChatRequest):
    # Stream response from Ollama
    async with httpx.AsyncClient() as client:
        async with client.stream(
            "POST",
            f"{OLLAMA_URL}/api/chat",
            json={...}
        ) as response:
            return StreamingResponse(response.aiter_bytes())

@app.get("/models")
async def list_models():
    # List available Ollama models
    ...
```

---

## Configuration

### Environment Variables

Automatically injected by Manus:
- `DATABASE_URL` - MySQL connection string
- `JWT_SECRET` - Session signing secret
- `VITE_APP_ID` - OAuth application ID
- `OAUTH_SERVER_URL` - OAuth server URL
- `VITE_OAUTH_PORTAL_URL` - Login portal URL
- `VITE_APP_TITLE` - Application title
- `VITE_APP_LOGO` - Logo URL

### Ollama Configuration

Edit `server/ollama_service.py`:
```python
OLLAMA_URL = "http://192.168.200.161:11434"
DEFAULT_MODEL = "llama2"
TEMPERATURE = 0.7
TOP_P = 0.9
```

### Theme Configuration

Edit `client/src/index.css`:
```css
:root {
  --primary: #00c4ff;           /* Electric cyan */
  --background: #ffffff;         /* Light background */
  --foreground: #0a1628;        /* Deep navy text */
}

.dark {
  --primary: #00c4ff;           /* Electric cyan */
  --background: #0a1628;        /* Deep navy background */
  --foreground: #e8f4f8;        /* Light text */
}
```

---

## Deployment Guide

### Using Manus Platform

1. Create checkpoint: `webdev_save_checkpoint`
2. Click "Publish" in Management UI
3. Configure domain in Settings → Domains
4. Enable SSL in Settings → General

### Manual Deployment

1. **Build:**
   ```bash
   pnpm build
   ```

2. **Deploy files:**
   ```bash
   scp -r dist/ user@server:/app/
   scp -r server/ user@server:/app/
   scp requirements.txt user@server:/app/
   ```

3. **Install dependencies:**
   ```bash
   cd /app
   npm install --production
   pip3 install -r requirements.txt
   ```

4. **Start services:**
   ```bash
   # Express backend
   NODE_ENV=production node dist/index.js
   
   # FastAPI service
   python3 -m uvicorn server.ollama_service:app --host 0.0.0.0 --port 8000
   ```

5. **Configure reverse proxy (Nginx):**
   ```nginx
   server {
     listen 80;
     server_name yourdomain.com;
     
     location / {
       proxy_pass http://localhost:3000;
       proxy_http_version 1.1;
       proxy_set_header Upgrade $http_upgrade;
       proxy_set_header Connection 'upgrade';
     }
     
     location /api {
       proxy_pass http://localhost:3000;
     }
   }
   ```

---

## Troubleshooting

### Ollama Connection Issues

**Error: Cannot connect to Ollama**

```bash
# Check Ollama is running
curl http://192.168.200.161:11434/api/tags

# Check firewall
sudo ufw allow 11434

# Verify URL in server/ollama_service.py
```

### Database Connection Issues

```bash
# Check MySQL is running
mysql -u root -p

# Verify DATABASE_URL
echo $DATABASE_URL

# Run migrations
pnpm db:push
```

### FastAPI Service Issues

```bash
# Check Python version
python3 --version

# Install dependencies
pip3 install -r requirements.txt

# Check port 8000
lsof -i :8000

# Run with verbose output
python3 -m uvicorn server.ollama_service:app --log-level debug
```

### Frontend Issues

```bash
# Clear cache
rm -rf node_modules pnpm-lock.yaml
pnpm install

# Rebuild
pnpm build

# Check TypeScript
pnpm type-check
```

---

## Performance & Security

### Performance Optimization

**Frontend:**
- Code splitting with Vite
- Lazy loading of components
- Optimistic UI updates
- Message virtualization

**Backend:**
- Connection pooling
- Streaming responses
- Request debouncing
- Efficient SQL queries

### Security Measures

1. **Authentication**: Manus OAuth with secure sessions
2. **User Isolation**: Messages scoped to authenticated user
3. **Input Validation**: Server-side validation of all inputs
4. **HTTPS**: Deploy with SSL/TLS
5. **CORS**: Restrict cross-origin requests
6. **Rate Limiting**: Implement on FastAPI endpoints
7. **SQL Injection**: Protected by Drizzle ORM

---

## Future Enhancements

- [ ] User presence indicators (online/offline status)
- [ ] Real-time collaboration (multiple users in same chat)
- [ ] Advanced model selection with parameter tuning
- [ ] Chat export (PDF, Markdown)
- [ ] Message search and filtering
- [ ] User preferences and settings
- [ ] Dark/light theme toggle
- [ ] Voice input/output
- [ ] Image generation integration
- [ ] Custom system prompts
- [ ] Chat sharing and permissions
- [ ] Analytics dashboard
- [ ] Mobile app (React Native)
- [ ] WebSocket support for real-time updates
- [ ] Message reactions and threading

---

## Support & Resources

- **Setup Guide**: See `SETUP.md`
- **User Guide**: See `userGuide.md`
- **Frontend Code**: `client/src/`
- **Backend Code**: `server/`
- **Database**: `drizzle/schema.ts`

## License

MIT License - See LICENSE file for details

---

**Last Updated:** October 29, 2025  
**Version:** 1.0.0  
**Status:** Production Ready
