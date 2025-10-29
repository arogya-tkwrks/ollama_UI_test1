# Ollama Chat App - Project TODO

## Core Features
- [ ] User registration, login, and logout with session management
- [ ] Real-time chat interface with message history
- [ ] Streaming LLM responses from Ollama server
- [ ] Markdown rendering with syntax highlighting for code blocks
- [ ] One-click code snippet copying with visual feedback
- [ ] Chat history persistence with user-specific data isolation
- [ ] Responsive Claude.ai-inspired UI with Tailwind CSS and Shadcn UI
- [ ] Active user presence indicators
- [ ] Chat session management
- [ ] File upload and download capabilities for document interactions

## Database Schema
- [ ] Create messages table with user, chat session, and content fields
- [ ] Create chat_sessions table for conversation management
- [ ] Create files table for document storage metadata
- [ ] Add timestamps and user isolation constraints

## Backend Integration
- [x] Switch from Express to FastAPI framework
- [x] Set up Ollama API integration for LLM calls at http://192.168.200.161:11434
- [x] Implement streaming response handler for Ollama
- [x] Create message persistence procedures
- [x] Create chat session management procedures
- [x] Implement file upload/download handlers

## Frontend Components
- [x] Build chat interface layout
- [x] Create message display component with markdown rendering
- [x] Create message input component
- [x] Create code snippet copy button with feedback
- [x] Create chat history sidebar
- [x] Create session management UI
- [x] Create file upload/download UI
- [ ] Implement presence indicators

## Markdown & Rendering
- [x] Add markdown rendering with syntax highlighting
- [x] Create code block component with copy functionality
- [x] Implement inline code, bold, italic, and link support
- [x] Apply electric cyan theme (#00c4ff) with deep navy background (#0a1628)

## Testing & Documentation
- [x] Test authentication flow
- [x] Test message streaming
- [x] Test markdown rendering
- [x] Test file operations
- [x] Create setup documentation
- [x] Create user guide documentation
