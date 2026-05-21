import { useState, useRef, useEffect } from "react";
import { useMutation } from "@tanstack/react-query";
import { analyzeMessage } from "../../api/chatbot.api";
import { RiSendPlaneLine, RiUserLine, RiChatHeartFill } from "react-icons/ri";

const SUGGESTIONS = [
  "Am I eligible to donate blood?",
  "What is my blood type compatible with?",
  "How often can I donate plasma?",
  "What happens on donation day?",
];

const SUGGESTION_ANSWERS = {
  "Am I eligible to donate blood?": `To be eligible to donate blood, you generally need to:
• Be in good general health and feel well.
• Be at least 17 years old (16 with parental consent in some areas).
• Weigh at least 110 pounds (50 kg).
• Not have donated blood in the last 56 days.
• Not have recent tattoos or piercings (within the last 3 months depending on local regulations).

You can also take our interactive Eligibility Test on the platform to check your eligibility status!`,

  "What is my blood type compatible with?": `Blood type compatibility depends on your antigen type:
• **O-Negative (O-)**: The universal donor; can donate to all blood types but can only receive from O-.
• **O-Positive (O+)**: Can donate to O+, A+, B+, AB+; can receive from O+ and O-.
• **A-Negative (A-)**: Can donate to A-, A+, AB-, AB+; can receive from A- and O-.
• **A-Positive (A+)**: Can donate to A+ and AB+; can receive from A+, A-, O+, O-.
• **B-Negative (B-)**: Can donate to B-, B+, AB-, AB+; can receive from B- and O-.
• **B-Positive (B+)**: Can donate to B+ and AB+; can receive from B+, B-, O+, O-.
• **AB-Negative (AB-)**: Can donate to AB- and AB+; can receive from AB-, A-, B-, O-.
• **AB-Positive (AB+)**: The universal recipient; can donate to AB+ only, but can receive from all types.

Check our Compatibility Page for a full visual chart!`,

  "How often can I donate plasma?": `You can donate plasma:
• Once every 28 days (up to 13 times a year) for standard plasma donations.
• If you are participating in a source plasma donation (plasmapheresis), you may donate up to twice a week, with at least 48 hours between donations.
• It is crucial to stay hydrated and eat a protein-rich meal before your donation to help your body replenish plasma quickly.`,

  "What happens on donation day?": `On the day of your donation, the process typically involves:
1. **Registration**: Verify your ID and contact details.
2. **Health Screening**: A brief check of your temperature, blood pressure, pulse, and hemoglobin levels.
3. **The Donation**: The actual blood draw takes about 8 to 10 minutes.
4. **Refreshment & Recovery**: Resting for 15 minutes with a snack and juice/water to restore fluids.

Be sure to drink plenty of water, eat a healthy meal beforehand, and bring a valid ID!`
};

const ChatbotPage = () => {
  const [messages, setMessages] = useState([
    {
      role: "bot",
      text: "Hello! I'm the MedBridge Assistant. Ask me anything about blood donation, plasma eligibility, or how the platform works.",
    },
  ]);
  const [input, setInput] = useState("");
  const [localIsTyping, setLocalIsTyping] = useState(false);
  const bottomRef = useRef(null);

  const mut = useMutation({
    mutationFn: (message) => analyzeMessage({ message }),
    onSuccess: (res) => {
      const reply =
        res.data?.reply ||
        res.data?.recommendations ||
        (typeof res.data?.message === "string" ? res.data.message : null) ||
        "The AI clinical assistant is currently under development. Please check back later.";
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

    // Check if user query matches any predefined questions
    const matchedQuestion = Object.keys(SUGGESTION_ANSWERS).find(
      (q) => q.toLowerCase() === msg.toLowerCase().trim()
    );

    if (matchedQuestion) {
      setLocalIsTyping(true);
      setTimeout(() => {
        setMessages((prev) => [
          ...prev,
          { role: "bot", text: SUGGESTION_ANSWERS[matchedQuestion] },
        ]);
        setLocalIsTyping(false);
      }, 1000);
    } else {
      mut.mutate(msg);
    }
  };

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, mut.isPending, localIsTyping]);

  const showLoading = mut.isPending || localIsTyping;

  return (
    <div className="flex flex-col h-[calc(100vh-8rem)] max-w-2xl mx-auto">
      {/* Header */}
      <div className="bg-white rounded-t-xl border border-slate-100 px-5 py-4 flex items-center gap-3 shadow-sm">
        <div className="w-10 h-10 bg-primary rounded-full flex items-center justify-center">
          <RiChatHeartFill size={20} className="text-white" />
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
                <RiChatHeartFill size={16} className="text-white" />
              ) : (
                <RiUserLine size={16} className="text-slate-500" />
              )}
            </div>
            <div
              className={`max-w-[80%] px-4 py-3 rounded-2xl text-sm leading-relaxed whitespace-pre-line ${m.role === "bot" ? "bg-white shadow-sm border border-slate-100 text-slate-700 rounded-tl-none" : "bg-primary text-white rounded-tr-none"}`}
            >
              {m.text}
            </div>
          </div>
        ))}

        {showLoading && (
          <div className="flex gap-3">
            <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center flex-shrink-0">
              <RiChatHeartFill size={16} className="text-white" />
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
            disabled={!input.trim() || showLoading}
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
