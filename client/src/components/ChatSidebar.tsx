import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Plus, Trash2, MessageSquare, Loader2 } from "lucide-react";
import { useState } from "react";

interface ChatSession {
  id: number;
  title: string;
  createdAt: Date;
  updatedAt: Date;
}

interface ChatSidebarProps {
  sessions: ChatSession[];
  currentSession: ChatSession | null;
  onSelectSession: (session: ChatSession) => void;
  onCreateNew: () => void;
  onDeleteSession: (sessionId: number) => void;
  isLoading: boolean;
}

export default function ChatSidebar({
  sessions,
  currentSession,
  onSelectSession,
  onCreateNew,
  onDeleteSession,
  isLoading,
}: ChatSidebarProps) {
  const [hoveredSessionId, setHoveredSessionId] = useState<number | null>(null);

  return (
    <div className="w-64 bg-card border-r border-border flex flex-col h-screen">
      {/* Header */}
      <div className="p-4 border-b border-border">
        <Button onClick={onCreateNew} className="w-full gap-2" variant="default">
          <Plus className="w-4 h-4" />
          New Chat
        </Button>
      </div>

      {/* Sessions List */}
      <div className="flex-1 overflow-y-auto p-2 space-y-2">
        {isLoading ? (
          <div className="flex items-center justify-center py-8">
            <Loader2 className="w-4 h-4 animate-spin text-muted-foreground" />
          </div>
        ) : sessions.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground text-sm">
            <MessageSquare className="w-8 h-8 mx-auto mb-2 opacity-50" />
            <p>No chats yet</p>
            <p className="text-xs mt-1">Create a new chat to get started</p>
          </div>
        ) : (
          sessions.map((session) => (
            <div
              key={session.id}
              onMouseEnter={() => setHoveredSessionId(session.id)}
              onMouseLeave={() => setHoveredSessionId(null)}
              className="relative"
            >
              <button
                onClick={() => onSelectSession(session)}
                className={`w-full text-left px-3 py-2 rounded-md transition-colors truncate ${
                  currentSession?.id === session.id
                    ? "bg-primary text-primary-foreground"
                    : "text-foreground hover:bg-accent hover:text-accent-foreground"
                }`}
              >
                <div className="flex items-center gap-2">
                  <MessageSquare className="w-4 h-4 flex-shrink-0" />
                  <span className="truncate text-sm">{session.title}</span>
                </div>
              </button>

              {hoveredSessionId === session.id && (
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onDeleteSession(session.id);
                  }}
                  className="absolute right-2 top-1/2 -translate-y-1/2 p-1 rounded hover:bg-destructive hover:text-destructive-foreground"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              )}
            </div>
          ))
        )}
      </div>

      {/* Footer */}
      <div className="border-t border-border p-4 text-xs text-muted-foreground">
        <p>Ollama Chat Interface</p>
        <p className="mt-1">Powered by Manus</p>
      </div>
    </div>
  );
}
