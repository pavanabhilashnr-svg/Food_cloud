import { useState, useEffect, useRef } from "react";
import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { trpc } from "@/lib/trpc";
import { useLocation } from "wouter";
import { ArrowLeft, Send, Loader2 } from "lucide-react";
import { Streamdown } from "streamdown";

export default function Chat() {
  const { user } = useAuth();
  const [, setLocation] = useLocation();
  const [messages, setMessages] = useState<Array<{ role: string; content: string }>>([]);
  const [input, setInput] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const { data: chatHistory } = trpc.chat.getHistory.useQuery();
  const sendMessageMutation = trpc.chat.sendMessage.useMutation();

  useEffect(() => {
    if (chatHistory) {
      setMessages(chatHistory);
    }
  }, [chatHistory]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!input.trim()) return;

    const userMessage = input;
    setInput("");
    setMessages((prev) => [...prev, { role: "user", content: userMessage }]);

    try {
      const response = await sendMessageMutation.mutateAsync({
        content: userMessage,
      });

      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: response.assistantMessage },
      ]);
    } catch (error) {
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: "Sorry, I encountered an error. Please try again.",
        },
      ]);
    }
  };

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-gray-600">Please sign in to use the chatbot.</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200">
        <div className="max-w-4xl mx-auto px-4 py-4 flex items-center gap-4">
          <button
            onClick={() => setLocation("/browse")}
            className="p-2 hover:bg-gray-100 rounded-lg"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <h1 className="text-2xl font-bold">Food Rescue Assistant</h1>
            <p className="text-sm text-gray-600">Powered by Google Gemini AI</p>
          </div>
        </div>
      </header>

      {/* Chat Container */}
      <div className="flex-1 max-w-4xl mx-auto w-full px-4 py-8 flex flex-col">
        <div className="flex-1 space-y-4 mb-4 overflow-y-auto">
          {messages.length === 0 ? (
            <div className="flex items-center justify-center h-full text-center">
              <div>
                <h2 className="text-2xl font-bold text-gray-900 mb-2">
                  Welcome to Food Rescue Assistant
                </h2>
                <p className="text-gray-600 mb-4">
                  Ask me anything about food rescue, donations, pickups, or how to use the platform.
                </p>
                <div className="grid md:grid-cols-2 gap-3 mt-6">
                  <button
                    onClick={() => setInput("How do I post a food item?")}
                    className="p-3 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 text-left"
                  >
                    <p className="font-medium text-gray-900">How do I post a food item?</p>
                  </button>
                  <button
                    onClick={() => setInput("How do I find food near me?")}
                    className="p-3 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 text-left"
                  >
                    <p className="font-medium text-gray-900">How do I find food near me?</p>
                  </button>
                  <button
                    onClick={() => setInput("What food categories are available?")}
                    className="p-3 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 text-left"
                  >
                    <p className="font-medium text-gray-900">What food categories are available?</p>
                  </button>
                  <button
                    onClick={() => setInput("How does the pickup process work?")}
                    className="p-3 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 text-left"
                  >
                    <p className="font-medium text-gray-900">How does the pickup process work?</p>
                  </button>
                </div>
              </div>
            </div>
          ) : (
            messages.map((message, index) => (
              <div
                key={index}
                className={`flex ${message.role === "user" ? "justify-end" : "justify-start"}`}
              >
                <div
                  className={`max-w-xs lg:max-w-md px-4 py-2 rounded-lg ${
                    message.role === "user"
                      ? "bg-blue-600 text-white"
                      : "bg-white border border-gray-300 text-gray-900"
                  }`}
                >
                  {message.role === "assistant" ? (
                    <Streamdown>{message.content}</Streamdown>
                  ) : (
                    <p>{message.content}</p>
                  )}
                </div>
              </div>
            ))
          )}
          {sendMessageMutation.isPending && (
            <div className="flex justify-start">
              <div className="bg-white border border-gray-300 px-4 py-2 rounded-lg">
                <Loader2 className="w-5 h-5 animate-spin text-blue-600" />
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Input Form */}
        <form onSubmit={handleSendMessage} className="flex gap-2">
          <Input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask me anything about food rescue..."
            disabled={sendMessageMutation.isPending}
            className="flex-1"
          />
          <Button
            type="submit"
            disabled={sendMessageMutation.isPending || !input.trim()}
            className="bg-blue-600 hover:bg-blue-700"
          >
            <Send className="w-4 h-4" />
          </Button>
        </form>
      </div>
    </div>
  );
}
