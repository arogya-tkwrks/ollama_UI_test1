# Ollama Chat Interface - User Guide

## Welcome to Your AI Chat Platform

**Ollama Chat Interface** is a modern, scalable chat application powered by Ollama LLM. Stream responses in real-time, manage chat history, and interact with code snippets seamlessly.

**Access:** https://your-domain.manus.space (after deployment)  
**Purpose:** Chat with Ollama LLM models with persistent history and markdown support  
**Authentication:** Login required (Manus OAuth)

---

## Powered by Manus

This application is built with cutting-edge technology:

- **Frontend:** React 19 + TypeScript + Tailwind CSS 4 + Shadcn UI
- **Backend:** Express.js with tRPC type-safe APIs
- **LLM Service:** FastAPI with streaming Ollama integration
- **Database:** MySQL with Drizzle ORM
- **Authentication:** Manus OAuth with session management
- **Deployment:** Auto-scaling infrastructure with global CDN

---

## Using Your Website

### Getting Started

1. **Sign In:** Click "Sign In" on the home page and authenticate with your Manus account
2. **Create Chat:** Once logged in, click "Go to Chat" to start a new conversation
3. **Start Typing:** Type your message and press Enter to send

### Chat Interface

The chat interface is divided into three main areas:

#### Left Sidebar - Chat History
- **"New Chat"** button: Create a new conversation session
- **Chat List:** View all your previous conversations
- **Delete:** Hover over a chat and click the trash icon to delete it

#### Center - Message Display
- **Messages:** Your messages appear on the right (blue background), AI responses on the left (dark background)
- **Markdown Support:** AI responses render markdown including **bold**, *italic*, `code`, and [links](https://example.com)
- **Code Blocks:** Syntax-highlighted code appears in dark blocks with language labels
- **Copy Code:** Click "Copy" on any code block to copy it to your clipboard

#### Bottom - Input Area
- **File Upload:** Click "Choose File" to upload documents (PDF, TXT, DOC, MD, JSON, CSV, XML)
- **File List:** View and manage uploaded files with download and delete options
- **Message Input:** Type your message here
- **Send Button:** Click or press Enter to send
- **Keyboard Shortcut:** Press Shift+Enter to create a new line without sending

### Model Selection

In the chat header, select which Ollama model to use:
- **Llama 2:** Fast, general-purpose model
- **Mistral:** Balanced performance and quality
- **Neural Chat:** Optimized for conversation

### Managing Conversations

**Rename Chat:** Click the chat title in the header to rename the current session  
**Delete Chat:** Click the trash icon in the header to delete the current session  
**Switch Chats:** Click any chat in the left sidebar to switch conversations  
**View History:** All messages are automatically saved and persist between sessions

### Working with Code

1. **Copy Code:** Click "Copy" on any code block
2. **Visual Feedback:** Button shows "Copied" confirmation for 2 seconds
3. **Supported Languages:** Python, JavaScript, TypeScript, SQL, Bash, and more

### Uploading Files

1. Click "Choose File" in the input area
2. Select a document (max 50MB)
3. Click "Upload" to save it to the session
4. Mention the file in your message to have the AI reference it
5. Click "Download" to retrieve the file later
6. Click the trash icon to remove a file

---

## Managing Your Website

### Settings & Configuration

Access the **Management UI** (right panel) to:

- **Settings:** Configure app title, logo, and visibility
- **Domains:** Bind custom domains or use auto-generated domain
- **Secrets:** Manage API keys and environment variables (if needed)
- **Database:** View and manage chat data directly
- **Dashboard:** Monitor usage analytics and performance

### Viewing Chat Data

1. Open **Management UI** → **Database**
2. Browse tables: `users`, `chat_sessions`, `messages`, `files`
3. View message history, user info, and uploaded files
4. Export data as needed

### Customizing Appearance

1. Go to **Settings** → **General**
2. Update **App Title** (displayed in header)
3. Update **App Logo** (image URL)
4. Changes apply immediately

---

## Next Steps

**Talk to Manus AI anytime** to request changes or add features. You can ask for:
- New chat features or UI improvements
- Additional Ollama model support
- Custom integrations
- Performance optimizations
- Bug fixes or enhancements

**Ready to explore?** Click "Go to Chat" and start your first conversation with Ollama. Try asking about code, writing, analysis, or any topic you're curious about!

---

## Troubleshooting

### Chat Not Working?
- Verify you're logged in (check top-right corner)
- Check that Ollama service is running
- Try creating a new chat session
- Refresh the page if messages don't appear

### Files Not Uploading?
- Ensure file size is under 50MB
- Check supported file types (PDF, TXT, DOC, MD, JSON, CSV, XML)
- Verify sufficient storage space

### Slow Responses?
- Smaller models (Llama 2) respond faster
- Check your internet connection
- Try shorter prompts for quicker responses

### Need Help?
Contact support through the Manus platform or check the detailed [Setup & Deployment Guide](./SETUP.md) for technical information.
