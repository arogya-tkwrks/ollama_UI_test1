import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Loader2, MessageSquare, Zap, Lock, Code } from "lucide-react";
import { APP_LOGO, APP_TITLE, getLoginUrl } from "@/const";
import { useLocation } from "wouter";

export default function Home() {
  const { user, loading, isAuthenticated, logout } = useAuth();
  const [, setLocation] = useLocation();

  const handleStartChat = () => {
    setLocation("/chat");
  };

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-br from-background to-accent/10">
      {/* Header */}
      <header className="border-b border-border bg-card/50 backdrop-blur">
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            {APP_LOGO && <img src={APP_LOGO} alt="Logo" className="h-8 w-8" />}
            <h1 className="text-2xl font-bold text-foreground">{APP_TITLE}</h1>
          </div>
          <div className="flex gap-2">
            {loading ? (
              <Loader2 className="w-5 h-5 animate-spin" />
            ) : isAuthenticated ? (
              <>
                <Button onClick={handleStartChat} className="gap-2">
                  <MessageSquare className="w-4 h-4" />
                  Open Chat
                </Button>
                <Button variant="outline" onClick={logout}>
                  Logout
                </Button>
              </>
            ) : (
              <Button onClick={() => (window.location.href = getLoginUrl())}>
                Sign In
              </Button>
            )}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-7xl mx-auto px-4 py-16 w-full">
        {isAuthenticated ? (
          <div className="text-center">
            <h2 className="text-4xl font-bold text-foreground mb-4">
              Welcome, {user?.name || "User"}!
            </h2>
            <p className="text-xl text-muted-foreground mb-8">
              Start chatting with Ollama LLM
            </p>
            <Button onClick={handleStartChat} size="lg" className="gap-2">
              <MessageSquare className="w-5 h-5" />
              Go to Chat
            </Button>
          </div>
        ) : (
          <div className="space-y-16">
            {/* Hero Section */}
            <div className="text-center space-y-6">
              <h2 className="text-5xl font-bold text-foreground">
                Chat with Ollama LLM
              </h2>
              <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
                A modern, scalable chat interface powered by Ollama with real-time
                streaming, markdown rendering, and code snippet management.
              </p>
              <Button
                onClick={() => (window.location.href = getLoginUrl())}
                size="lg"
                className="gap-2"
              >
                Get Started
              </Button>
            </div>

            {/* Features Grid */}
            <div className="grid md:grid-cols-2 gap-8">
              <div className="p-6 rounded-lg border border-border bg-card hover:bg-card/80 transition">
                <MessageSquare className="w-8 h-8 text-primary mb-4" />
                <h3 className="text-lg font-semibold text-foreground mb-2">
                  Real-time Chat
                </h3>
                <p className="text-muted-foreground">
                  Stream responses from Ollama with real-time message updates and
                  persistent chat history.
                </p>
              </div>

              <div className="p-6 rounded-lg border border-border bg-card hover:bg-card/80 transition">
                <Code className="w-8 h-8 text-primary mb-4" />
                <h3 className="text-lg font-semibold text-foreground mb-2">
                  Code Snippets
                </h3>
                <p className="text-muted-foreground">
                  Markdown rendering with syntax highlighting and one-click code
                  copying.
                </p>
              </div>

              <div className="p-6 rounded-lg border border-border bg-card hover:bg-card/80 transition">
                <Lock className="w-8 h-8 text-primary mb-4" />
                <h3 className="text-lg font-semibold text-foreground mb-2">
                  Secure Auth
                </h3>
                <p className="text-muted-foreground">
                  User authentication with session management and user-specific data
                  isolation.
                </p>
              </div>

              <div className="p-6 rounded-lg border border-border bg-card hover:bg-card/80 transition">
                <Zap className="w-8 h-8 text-primary mb-4" />
                <h3 className="text-lg font-semibold text-foreground mb-2">
                  File Support
                </h3>
                <p className="text-muted-foreground">
                  Upload and download files for document interactions with the LLM.
                </p>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-border bg-card/50 py-8">
        <div className="max-w-7xl mx-auto px-4 text-center text-sm text-muted-foreground">
          <p>Ollama Chat Interface • Powered by Manus</p>
        </div>
      </footer>
    </div>
  );
}
