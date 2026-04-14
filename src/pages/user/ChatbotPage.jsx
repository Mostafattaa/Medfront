import { useState, useRef, useEffect } from "react";
import { useMutation } from "@tanstack/react-query";
import { analyzeMessage } from "../../api/chatbot.api";
import { RiSendPlaneLine, RiUserLine } from "react-icons/ri";
import { MdBloodtype } from "react-icons/md";

const SUGGESTIONS = [
  "Am I eligible to donate blood?",
  "What is my blood type compatible with?",
  "How often can I donate plasma?",
  "What happens on donation day?",
];

const ChatbotPage = () => {
  const [messages, setMessages] = useState([
    {
      role: "bot",
      text: "Hello! I'm the MedBridge Assistant. Ask me anything about blood donation, plasma eligibility, or how the platform works.",
    },
  ]);
  const [input, setInput] = useState("");
  const bottomRef = useRef(null);

  const mut = useMutation({
    mutationFn: (message) => analyzeMessage({ message }),
    onSuccess: (res) => {
      const reply =
        res.data?.reply ||
        res.data?.message ||
        "I received your message. Our team will follow up shortly.";
      setMessages((prev) => [...prev, { role: "bot", text: reply }]);
    },
    onError: () =>
      setMessages((prev) => [
        ...prev,
        {
          role: "bot",
          text: "Sorry, I could not process that. Please try again.",
        },
      ]),
  });

  const send = (text) => {
    const msg = text || input.trim();
    if (!msg) return;
    setMessages((prev) => [...prev, { role: "user", text: msg }]);
    setInput("");
    mut.mutate(msg);
  };

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, mut.isPending]);

  return (
    <div className="flex flex-col h-[calc(100vh-8rem)] max-w-2xl mx-auto">
      {/* Header */}
      <div className="bg-white rounded-t-xl border border-slate-100 px-5 py-4 flex items-center gap-3 shadow-sm">
        <div className="w-10 h-10 bg-primary rounded-full flex items-center justify-center">
          <MdBloodtype size={20} className="text-white" />
        </div>
        <div>
          <p className="font-black text-slate-800">MedBridge Assistant</p>
          <div className="flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 bg-green-500 rounded-full" />
            <span className="text-xs text-green-600 font-semibold">Online</span>
          </div>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto bg-slate-50 border-x border-slate-100 px-4 py-4 space-y-4">
        {/* Suggestions */}
        {messages.length === 1 && (
          <div className="flex flex-wrap gap-2 mb-2">
            {SUGGESTIONS.map((s) => (
              <button
                key={s}
                onClick={() => send(s)}
                className="text-xs font-semibold px-3 py-1.5 bg-white border border-slate-200 rounded-full text-slate-600 hover:border-primary hover:text-primary transition"
              >
                {s}
              </button>
            ))}
          </div>
        )}

        {messages.map((m, i) => (
          <div
            key={i}
            className={`flex gap-3 ${m.role === "user" ? "flex-row-reverse" : ""}`}
          >
            <div
              className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${m.role === "bot" ? "bg-primary" : "bg-slate-200"}`}
            >
              {m.role === "bot" ? (
                <MdBloodtype size={16} className="text-white" />
              ) : (
                <RiUserLine size={16} className="text-slate-500" />
              )}
            </div>
            <div
              className={`max-w-[80%] px-4 py-3 rounded-2xl text-sm leading-relaxed ${m.role === "bot" ? "bg-white shadow-sm border border-slate-100 text-slate-700 rounded-tl-none" : "bg-primary text-white rounded-tr-none"}`}
            >
              {m.text}
            </div>
          </div>
        ))}

        {mut.isPending && (
          <div className="flex gap-3">
            <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center flex-shrink-0">
              <MdBloodtype size={16} className="text-white" />
            </div>
            <div className="bg-white shadow-sm border border-slate-100 rounded-2xl rounded-tl-none px-4 py-3 flex items-center gap-1">
              {[0, 1, 2].map((i) => (
                <span
                  key={i}
                  className="w-1.5 h-1.5 bg-slate-300 rounded-full animate-bounce"
                  style={{ animationDelay: `${i * 0.15}s` }}
                />
              ))}
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <div className="bg-white rounded-b-xl border border-slate-100 border-t-0 p-3 shadow-sm">
        <div className="flex items-center gap-2 bg-slate-50 rounded-xl px-4 py-2">
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && !e.shiftKey && send()}
            placeholder="Ask about blood donation, eligibility, plasma..."
            className="flex-1 bg-transparent outline-none text-sm text-slate-700 placeholder:text-slate-400"
          />
          <button
            onClick={() => send()}
            disabled={!input.trim() || mut.isPending}
            className="w-9 h-9 bg-primary rounded-xl flex items-center justify-center text-white hover:opacity-90 transition disabled:opacity-40"
          >
            <RiSendPlaneLine size={16} />
          </button>
        </div>
      </div>
    </div>
  );
};

export default ChatbotPage;
