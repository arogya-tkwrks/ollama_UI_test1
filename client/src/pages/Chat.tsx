import { useEffect, useRef, useState } from "react";
import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { Loader2, Send, Plus, Trash2, Upload } from "lucide-react";
import { trpc } from "@/lib/trpc";
import ChatSidebar from "@/components/ChatSidebar";
import MessageBubble from "@/components/MessageBubble";
import FileUpload from "@/components/FileUpload";
import FileList from "@/components/FileList";
import { useLocation } from "wouter";

interface Message {
  id: number;
  role: "user" | "assistant";
  content: string;
  createdAt: Date;
}

interface ChatSession {
  id: number;
  title: string;
  createdAt: Date;
  updatedAt: Date;
}

export default function Chat() {
  const { user, loading: authLoading } = useAuth();
  const [, setLocation] = useLocation();
  const [sessions, setSessions] = useState<ChatSession[]>([]);
  const [currentSession, setCurrentSession] = useState<ChatSession | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputValue, setInputValue] = useState("");
  const [isStreaming, setIsStreaming] = useState(false);
  const [selectedModel, setSelectedModel] = useState("llama2");
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // tRPC mutations and queries
  const createSessionMutation = trpc.chat.createSession.useMutation();
  const getSessionsQuery = trpc.chat.getSessions.useQuery();
  const getMessagesQuery = trpc.chat.getMessages.useQuery(
    { sessionId: currentSession?.id || 0 },
    { enabled: !!currentSession }
  );
  const sendMessageMutation = trpc.chat.sendMessage.useMutation();
  const saveAssistantMessageMutation = trpc.chat.saveAssistantMessage.useMutation();
  const deleteSessionMutation = trpc.chat.deleteSession.useMutation();

  // Redirect to home if not authenticated
  useEffect(() => {
    if (!authLoading && !user) {
      setLocation("/");
    }
  }, [user, authLoading, setLocation]);

  // Load sessions
  useEffect(() => {
    if (getSessionsQuery.data) {
      setSessions(getSessionsQuery.data);
      if (!currentSession && getSessionsQuery.data.length > 0) {
        setCurrentSession(getSessionsQuery.data[0]);
      }
    }
  }, [getSessionsQuery.data]);

  // Load messages for current session
  useEffect(() => {
    if (getMessagesQuery.data) {
      setMessages(
        getMessagesQuery.data.map((msg: any) => ({
          ...msg,
          createdAt: new Date(msg.createdAt),
        }))
      );
    } else if (currentSession) {
      setMessages([]);
    }
  }, [getMessagesQuery.data, currentSession?.id]);

  // Auto scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleCreateNewChat = async () => {
    try {
      const result = await createSessionMutation.mutateAsync({
        title: `Chat ${new Date().toLocaleTimeString()}`,
      });
      if (result.success) {
        await getSessionsQuery.refetch();
      }
    } catch (error) {
      console.error("Failed to create session:", error);
    }
  };

  const handleSendMessage = async () => {
    if (!inputValue.trim() || !currentSession || isStreaming) return;

    const userMessage = inputValue;
    setInputValue("");

    // Add user message to UI immediately
    const newUserMessage: Message = {
      id: Date.now(),
      role: "user",
      content: userMessage,
      createdAt: new Date(),
    };
    setMessages([...messages, newUserMessage]);

    try {
      // Save user message to database
      await sendMessageMutation.mutateAsync({
        sessionId: currentSession.id,
        content: userMessage,
        model: selectedModel,
      });

      setIsStreaming(true);
      let assistantContent = "";

      // Add placeholder for assistant message
      const placeholderMessage: Message = {
        id: -1,
        role: "assistant",
        content: "",
        createdAt: new Date(),
      };
      setMessages((prev) => [...prev, placeholderMessage]);

      // Call FastAPI for streaming response
      const response = await fetch("http://localhost:8000/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          messages: [
            ...messages.map((m) => ({
              role: m.role,
              content: m.content,
            })),
            { role: "user", content: userMessage },
          ],
          model: selectedModel,
          temperature: 0.7,
          top_p: 0.9,
          stream: true,
        }),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      // Process streaming response
      const reader = response.body?.getReader();
      if (!reader) throw new Error("No response body");

      const decoder = new TextDecoder();
      let buffer = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split("\n");
        buffer = lines.pop() || "";

        for (const line of lines) {
          if (line.trim()) {
            try {
              const data = JSON.parse(line);
              if (data.message?.content) {
                assistantContent += data.message.content;
                // Update the assistant message in real-time
                setMessages((prev) => {
                  const lastMsg = prev[prev.length - 1];
                  if (lastMsg?.role === "assistant" && lastMsg?.id === -1) {
                    return [
                      ...prev.slice(0, -1),
                      { ...lastMsg, content: assistantContent },
                    ];
                  }
                  return prev;
                });
              }
            } catch (e) {
              console.error("Failed to parse streaming response:", e);
            }
          }
        }
      }

      // Replace placeholder with final message
      setMessages((prev) => {
        const lastMsg = prev[prev.length - 1];
        if (lastMsg?.id === -1) {
          return [
            ...prev.slice(0, -1),
            { ...lastMsg, id: Date.now() },
          ];
        }
        return prev;
      });

      // Save complete assistant message to database
      if (assistantContent) {
        await saveAssistantMessageMutation.mutateAsync({
          sessionId: currentSession.id,
          content: assistantContent,
        });
      }

      setIsStreaming(false);
    } catch (error) {
      console.error("Failed to send message:", error);
      // Remove placeholder on error
      setMessages((prev) => prev.filter((m) => m.id !== -1));
      setIsStreaming(false);
    }
  };

  const handleDeleteSession = async (sessionId: number) => {
    try {
      await deleteSessionMutation.mutateAsync({ sessionId });
      await getSessionsQuery.refetch();
      if (currentSession?.id === sessionId) {
        setCurrentSession(null);
        setMessages([]);
      }
    } catch (error) {
      console.error("Failed to delete session:", error);
    }
  };

  const handleSelectSession = (session: ChatSession) => {
    setCurrentSession(session);
  };

  if (authLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="animate-spin w-8 h-8" />
      </div>
    );
  }

  return (
    <div className="flex h-screen bg-background">
      {/* Sidebar */}
      <ChatSidebar
        sessions={sessions}
        currentSession={currentSession}
        onSelectSession={handleSelectSession}
        onCreateNew={handleCreateNewChat}
        onDeleteSession={handleDeleteSession}
        isLoading={getSessionsQuery.isLoading}
      />

      {/* Main Chat Area */}
      <div className="flex-1 flex flex-col">
        {/* Header */}
        {currentSession && (
          <div className="border-b border-border bg-card p-4 flex items-center justify-between">
            <div className="flex-1">
              <h1 className="text-xl font-semibold text-foreground">
                {currentSession.title}
              </h1>
              <p className="text-sm text-muted-foreground">
                Model: {selectedModel}
              </p>
            </div>
            <div className="flex gap-2">
              <select
                value={selectedModel}
                onChange={(e) => setSelectedModel(e.target.value)}
                className="px-3 py-2 rounded-md border border-border bg-background text-foreground text-sm"
              >
                <option value="llama2">Llama 2</option>
                <option value="mistral">Mistral</option>
                <option value="neural-chat">Neural Chat</option>
              </select>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => handleDeleteSession(currentSession.id)}
              >
                <Trash2 className="w-4 h-4" />
              </Button>
            </div>
          </div>
        )}

        {/* Messages Area */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {messages.length === 0 && !isStreaming && (
            <div className="flex items-center justify-center h-full text-center">
              <div>
                <h2 className="text-2xl font-bold text-foreground mb-2">
                  Start a conversation
                </h2>
                <p className="text-muted-foreground">
                  Type a message below to begin chatting with {selectedModel}
                </p>
              </div>
            </div>
          )}

          {messages.map((message) => (
            <MessageBubble key={message.id} message={message} />
          ))}

          {isStreaming && messages[messages.length - 1]?.role !== "assistant" && (
            <div className="flex gap-2 items-start">
              <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center flex-shrink-0">
                <span className="text-xs font-bold text-primary-foreground">
                  AI
                </span>
              </div>
              <Card className="p-3 max-w-2xl">
                <Loader2 className="w-4 h-4 animate-spin" />
              </Card>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Input Area */}
        {currentSession && (
          <div className="border-t border-border bg-card p-4 space-y-3">
            <FileUpload sessionId={currentSession.id} />
            <FileList sessionId={currentSession.id} />
            <div className="flex gap-2">
              <Input
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                onKeyPress={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    handleSendMessage();
                  }
                }}
                placeholder="Type your message..."
                disabled={isStreaming}
                className="flex-1"
              />
              <Button
                onClick={handleSendMessage}
                disabled={isStreaming || !inputValue.trim()}
                className="gap-2"
              >
                <Send className="w-4 h-4" />
              </Button>
            </div>
            <p className="text-xs text-muted-foreground">
              Press Enter to send, Shift+Enter for new line
            </p>
          </div>
        )}

        {!currentSession && (
          <div className="flex-1 flex items-center justify-center">
            <Button onClick={handleCreateNewChat} className="gap-2">
              <Plus className="w-4 h-4" />
              Create New Chat
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
