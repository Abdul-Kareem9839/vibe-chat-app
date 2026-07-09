import React, { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Terminal, Globe, Flame, Send, Cpu } from "lucide-react";

const PERSONAS = [
  {
    id: "coder",
    name: "CodeForge",
    icon: Terminal,
    desc: "Full-Stack & System Design Expert",
  },
  {
    id: "tutor",
    name: "LinguaGuide",
    icon: Globe,
    desc: "Language Learning & Grammar Mentor",
  },
  {
    id: "coach",
    name: "PeakPulse",
    icon: Flame,
    desc: "Fitness, Habits & Motivation Coach",
  },
];

export default function App() {
  const [activePersona, setActivePersona] = useState("coder");
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [isStreaming, setIsStreaming] = useState(false);
  const chatEndRef = useRef(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isStreaming]);

  const handleSend = async (e) => {
    e.preventDefault();
    if (!input.trim() || isStreaming) return;

    const currentPrompt = input;
    const userMessage = { role: "user", content: currentPrompt };

    // Lock controls and register user message immediately
    setMessages((prev) => [...prev, userMessage]);
    setInput("");
    setIsStreaming(true);

    const botMessageId = Date.now();
    // Add placeholder immediately to trigger typing layout frame
    setMessages((prev) => [
      ...prev,
      { id: botMessageId, role: "assistant", content: "" },
    ]);

    try {
      const targetUrl =
        window.location.hostname === "localhost"
          ? "http://localhost:8080/api/chat"
          : "/api/chat";

      const response = await fetch(targetUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: currentPrompt,
          persona: activePersona,
        }),
      });

      if (!response.ok) throw new Error("Failed to connect to backend");

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let done = false;

      while (!done) {
        const { value, done: readerDone } = await reader.read();
        done = readerDone;
        const chunk = decoder.decode(value, { stream: !done });

        setMessages((prev) =>
          prev.map((msg) =>
            msg.id === botMessageId
              ? { ...msg, content: msg.content + chunk }
              : msg,
          ),
        );
      }
    } catch (error) {
      setMessages((prev) =>
        prev.map((msg) =>
          msg.id === botMessageId
            ? {
                ...msg,
                content:
                  "Connection error. Please verify backend configurations.",
              }
            : msg,
        ),
      );
    } finally {
      setIsStreaming(false);
    }
  };

  const ActiveIconComponent =
    PERSONAS.find((p) => p.id === activePersona)?.icon || Cpu;

  return (
    <div className="flex h-screen bg-slate-900 text-slate-100 font-sans antialiased">
      {/* Sidebar navigation panel */}
      <aside className="w-80 bg-slate-950 border-r border-slate-800 p-6 flex flex-col justify-between hidden md:flex">
        <div>
          <h1 className="text-xl font-bold bg-gradient-to-r from-cyan-400 to-blue-500 bg-clip-text text-transparent mb-8 flex items-center gap-2">
            <Cpu className="w-5 h-5 text-cyan-400" /> PersonaAI Workspace
          </h1>
          <div className="space-y-3">
            {PERSONAS.map((p) => {
              const Icon = p.icon;
              return (
                <button
                  key={p.id}
                  onClick={() => {
                    if (!isStreaming) {
                      setActivePersona(p.id);
                      setMessages([]);
                    }
                  }}
                  className={`w-full text-left p-4 rounded-xl border transition-all duration-200 flex items-center space-x-4 ${
                    activePersona === p.id
                      ? "bg-blue-600/10 border-blue-500 text-blue-400 shadow-inner"
                      : "bg-slate-900/50 border-slate-800 hover:border-slate-700 text-slate-400"
                  }`}
                  disabled={isStreaming}
                >
                  <Icon
                    className={`w-5 h-5 ${activePersona === p.id ? "text-blue-400" : "text-slate-500"}`}
                  />
                  <div>
                    <h3 className="font-semibold text-slate-200">{p.name}</h3>
                    <p className="text-xs text-slate-500 mt-0.5">{p.desc}</p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
        <div className="text-xs text-slate-600 border-t border-slate-800 pt-4 tracking-wide">
          Vibe Coding Master Series Deployment • 2026
        </div>
      </aside>

      {/* Main chat pipeline */}
      <main className="flex-1 flex flex-col h-full bg-slate-900">
        <header className="px-6 py-4 border-b border-slate-800 bg-slate-950/50 flex justify-between items-center shadow-sm">
          <div className="flex items-center space-x-3">
            <ActiveIconComponent className="w-5 h-5 text-blue-400" />
            <h2 className="font-semibold text-slate-200">
              {PERSONAS.find((p) => p.id === activePersona)?.name} Active
            </h2>
          </div>
          <span className="px-3 py-1 rounded-full text-xs font-mono tracking-wide uppercase bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 shadow-sm animate-pulse">
            Live Stream Connected
          </span>
        </header>

        {/* Dynamic scroll field with empty-state guide */}
        <div className="flex-1 overflow-y-auto no-scrollbar p-6 space-y-4">
          <AnimatePresence initial={false}>
            {messages.length === 0 ? (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="h-full flex flex-col items-center justify-center text-center p-8 text-slate-500 max-w-md mx-auto space-y-3"
              >
                <ActiveIconComponent className="w-12 h-12 text-slate-700 mb-2 stroke-[1.5]" />
                <p className="text-sm font-medium text-slate-400">
                  Conversation cleared. Send a message to wake up{" "}
                  {PERSONAS.find((p) => p.id === activePersona)?.name}.
                </p>
                <p className="text-xs text-slate-600">
                  The session will stream responses over an active asynchronous
                  loop using Groq LPUs.
                </p>
              </motion.div>
            ) : (
              messages.map((msg, index) => (
                <motion.div
                  key={msg.id || index}
                  initial={{ opacity: 0, y: 15, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.2, ease: "easeOut" }}
                  className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
                >
                  <div
                    className={`max-w-2xl px-5 py-3 rounded-2xl text-sm leading-relaxed whitespace-pre-wrap ${
                      msg.role === "user"
                        ? "bg-blue-600 text-white rounded-br-none shadow-lg shadow-blue-600/15"
                        : "bg-slate-800 text-slate-200 border border-slate-700/50 rounded-bl-none shadow-md"
                    }`}
                  >
                    {msg.content || (
                      <span className="flex space-x-1.5 items-center h-5 py-1 px-1">
                        <span className="w-2 h-2 bg-slate-400 rounded-full animate-bounce [animation-delay:-0.3s]" />
                        <span className="w-2 h-2 bg-slate-400 rounded-full animate-bounce [animation-delay:-0.15s]" />
                        <span className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" />
                      </span>
                    )}
                  </div>
                </motion.div>
              ))
            )}
          </AnimatePresence>
          <div ref={chatEndRef} />
        </div>

        {/* Input submission area */}
        <footer className="p-4 bg-slate-950/40 border-t border-slate-800 backdrop-blur-sm">
          <form
            onSubmit={handleSend}
            className="max-w-4xl mx-auto flex space-x-4"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={
                isStreaming
                  ? "Awaiting stream generation completion..."
                  : `Send a message to ${PERSONAS.find((p) => p.id === activePersona)?.name}...`
              }
              className="flex-1 bg-slate-950 border border-slate-800 rounded-xl px-5 py-3.5 text-sm text-slate-200 placeholder-slate-500 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              disabled={isStreaming}
              autoFocus
            />
            <button
              type="submit"
              disabled={isStreaming || !input.trim()}
              className="bg-blue-600 hover:bg-blue-500 disabled:bg-slate-800 text-white font-medium px-6 py-3.5 rounded-xl transition-all duration-150 shadow-lg shadow-blue-600/10 disabled:shadow-none flex items-center gap-2 text-sm disabled:opacity-50"
            >
              <Send className="w-4 h-4" />
              Send
            </button>
          </form>
        </footer>
      </main>
    </div>
  );
}
