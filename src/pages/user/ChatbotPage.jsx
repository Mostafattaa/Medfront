import { useState, useRef, useEffect, useCallback } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { analyzeScan } from "../../api/chatbot.api";
import { sendAiMessage, listAiSessions, getAiSession, archiveAiSession } from "../../api/ai-chat.api.js";
import {
  RiSendPlaneLine,
  RiUserLine,
  RiChatHeartFill,
  RiBrainLine,
  RiFileList3Line,
  RiUploadCloud2Line,
  RiArrowLeftLine,
  RiLoader2Line,
  RiAlertLine,
  RiStethoscopeLine,
  RiShieldLine,
  RiQuestionLine,
  RiAddLine,
  RiHistoryLine,
  RiMenuLine,
  RiCloseLine,
} from "react-icons/ri";

/* ─── Helpers ────────────────────────────────────────────────────────────── */
function timeAgo(date) {
  if (!date) return "";
  const diff = (Date.now() - new Date(date)) / 1000;
  if (diff < 60) return "just now";
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  return `${Math.floor(diff / 86400)}d ago`;
}

function urgencyColor(level) {
  const l = (level || "").toLowerCase();
  if (l === "high" || l === "emergency") return "bg-red-100 text-red-700 border-red-200";
  if (l === "medium" || l === "moderate") return "bg-amber-50 text-amber-700 border-amber-200";
  return "bg-green-50 text-green-700 border-green-200";
}

function urgencyDot(level) {
  const l = (level || "").toLowerCase();
  if (l === "high" || l === "emergency") return "bg-red-500";
  if (l === "medium" || l === "moderate") return "bg-amber-400";
  return "bg-green-500";
}

const WELCOME_MSG = {
  role: "assistant",
  content:
    "أهلًا! أنا المساعد الطبي من MedBridge. اكتب الأعراض اللي حاسس بيها أو سؤالك الطبي وسأرد عليك.\n\nHello! I'm the MedBridge Clinical Assistant. Describe your symptoms in Arabic or English.",
  aiMetadata: null,
};

/* ─── Rich AI response card ──────────────────────────────────────────────── */
const AiMessageCard = ({ content, meta, onFollowUp }) => {
  const isEmergency =
    meta?.mode === "emergency" ||
    (meta?.urgency || "").toLowerCase() === "high";

  return (
    <div className="space-y-2.5">
      {/* Emergency banner */}
      {isEmergency && (
        <div className="flex items-center gap-2 bg-red-100 border border-red-300 rounded-xl px-3 py-2">
          <RiAlertLine size={15} className="text-red-600 flex-shrink-0" />
          <span className="text-xs font-black text-red-700">
            ⚠️ طارئ — اطلب مساعدة طبية فوراً / Emergency — seek immediate care
          </span>
        </div>
      )}

      {/* Main answer */}
      <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-line">{content}</p>

      {/* Diagnosis + urgency row */}
      {meta && (meta.possibleDiagnosis || meta.displayDiagnosisAr || meta.urgency) && (
        <div className="grid grid-cols-2 gap-2">
          {(meta.possibleDiagnosis || meta.displayDiagnosisAr) && (
            <div className="bg-slate-50 border border-slate-100 rounded-lg p-2.5">
              <p className="text-[10px] font-black text-slate-400 uppercase mb-1 flex items-center gap-1">
                <RiStethoscopeLine size={11} /> التشخيص / Diagnosis
              </p>
              <p className="text-xs font-bold text-slate-800">
                {meta.displayDiagnosisAr || meta.possibleDiagnosis}
              </p>
              {meta.confidence > 0 && (
                <div className="mt-1.5">
                  <div className="flex justify-between text-[10px] text-slate-400 mb-0.5">
                    <span>Confidence</span>
                    <span>{(meta.confidence * 100).toFixed(0)}%</span>
                  </div>
                  <div className="w-full bg-slate-200 h-1.5 rounded-full">
                    <div
                      className="bg-red-500 h-full rounded-full"
                      style={{ width: `${meta.confidence * 100}%` }}
                    />
                  </div>
                </div>
              )}
            </div>
          )}
          {meta.urgency && (
            <div className={`border rounded-lg p-2.5 ${urgencyColor(meta.urgency)}`}>
              <p className="text-[10px] font-black uppercase mb-1 opacity-70">Urgency</p>
              <p className="text-xs font-black capitalize">{meta.urgency}</p>
              {(meta.displayDoctorAr || meta.doctorSuggestion) && (
                <p className="text-[10px] mt-1 opacity-80">
                  See: {meta.displayDoctorAr || meta.doctorSuggestion}
                </p>
              )}
            </div>
          )}
        </div>
      )}

      {/* Precautions */}
      {meta?.precautions?.length > 0 && (
        <div className="bg-blue-50 border border-blue-100 rounded-lg p-2.5">
          <p className="text-[10px] font-black text-blue-600 uppercase mb-1.5 flex items-center gap-1">
            <RiShieldLine size={11} /> الاحتياطات / Precautions
          </p>
          <ul className="space-y-1">
            {meta.precautions.map((p, i) => (
              <li key={i} className="text-xs text-slate-700 flex items-start gap-1.5">
                <span className="text-blue-400 mt-0.5 flex-shrink-0">•</span>
                {p}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Follow-up question chips */}
      {meta?.followUpQuestions?.length > 0 && (
        <div className="space-y-1">
          <p className="text-[10px] font-black text-slate-400 uppercase flex items-center gap-1">
            <RiQuestionLine size={11} /> متابعة / Follow-up
          </p>
          <div className="flex flex-wrap gap-1.5">
            {meta.followUpQuestions.map((q, i) => (
              <button
                key={i}
                onClick={() => onFollowUp && onFollowUp(q)}
                className="text-[11px] bg-slate-100 hover:bg-red-50 hover:border-red-300 hover:text-red-700 text-slate-600 px-2 py-1 rounded-full border border-slate-200 transition text-left"
              >
                {q}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

/* ─── Session list item ──────────────────────────────────────────────────── */
const SessionItem = ({ session, isActive, onClick }) => {
  const urgency = session.lastKnownCaseState?.urgency_level;
  return (
    <button
      onClick={onClick}
      className={`w-full text-left px-3 py-2.5 rounded-xl transition group ${
        isActive
          ? "bg-red-50 border border-red-200"
          : "hover:bg-slate-50 border border-transparent"
      }`}
    >
      <div className="flex items-start justify-between gap-2">
        <p
          className={`text-xs font-bold truncate flex-1 ${
            isActive ? "text-red-700" : "text-slate-700"
          }`}
        >
          {session.title || "Chat"}
        </p>
        {urgency && (
          <span
            className={`w-2 h-2 rounded-full flex-shrink-0 mt-0.5 ${urgencyDot(urgency)}`}
          />
        )}
      </div>
      <p className="text-[10px] text-slate-400 mt-0.5">
        {timeAgo(session.lastMessageAt)}
      </p>
    </button>
  );
};

/* ══════════════════════════════════════════════════════════════════════════ */
/*  SYMPTOMS CHAT                                                             */
/* ══════════════════════════════════════════════════════════════════════════ */
const SymptomsChat = ({ onBack }) => {
  const qc = useQueryClient();
  const [messages, setMessages] = useState([WELCOME_MSG]);
  const [activeSessionId, setActiveSessionId] = useState(null);
  const [input, setInput] = useState("");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const bottomRef = useRef(null);
  const textareaRef = useRef(null);

  /* sessions list */
  const { data: sessionsData } = useQuery({
    queryKey: ["ai-sessions"],
    queryFn: () => listAiSessions().then((r) => r.data),
    staleTime: 30000,
  });
  const sessions = sessionsData?.sessions || [];

  /* send message */
  const sendMut = useMutation({
    mutationFn: (payload) => sendAiMessage(payload).then((r) => r.data),
    onSuccess: (data) => {
      setActiveSessionId(data.conversationId);
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: data.answer,
          aiMetadata: {
            mode: data.mode,
            urgency: data.urgencyLevel,
            possibleDiagnosis: data.possibleDiagnosis,
            displayDiagnosisAr: data.displayDiagnosisAr,
            doctorSuggestion: data.suggestedDoctor,
            displayDoctorAr: data.displayDoctorAr,
            confidence: data.confidence,
            extractedSymptoms: data.extractedSymptoms,
            precautions: data.precautions,
            followUpQuestions: data.followUpQuestions,
            needsFollowUp: data.needsFollowUp,
          },
        },
      ]);
      qc.invalidateQueries(["ai-sessions"]);
    },
    onError: () => {
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: "عذراً، حدث خطأ. حاول مرة أخرى.\n\nSorry, something went wrong. Please try again.",
          aiMetadata: null,
        },
      ]);
    },
  });

  /* load a session */
  const loadSession = useCallback(async (session) => {
    setActiveSessionId(session._id);
    setSidebarOpen(false);
    try {
      const res = await getAiSession(session._id);
      const msgs = res.data?.messages || [];
      setMessages(
        msgs.length > 0
          ? msgs.map((m) => ({
              role: m.role,
              content: m.content,
              aiMetadata: m.role === "assistant" ? m.aiMetadata : null,
            }))
          : [WELCOME_MSG]
      );
    } catch {
      setMessages([WELCOME_MSG]);
    }
  }, []);

  /* new chat */
  const newChat = useCallback(() => {
    setActiveSessionId(null);
    setMessages([WELCOME_MSG]);
    setSidebarOpen(false);
    textareaRef.current?.focus();
  }, []);

  /* send */
  const handleSend = (text) => {
    const msg = (text || input).trim();
    if (!msg || sendMut.isPending) return;
    setMessages((prev) => [...prev, { role: "user", content: msg, aiMetadata: null }]);
    setInput("");
    sendMut.mutate({
      message: msg,
      conversationId: activeSessionId || undefined,
    });
  };

  /* keyboard */
  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  /* scroll to bottom */
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, sendMut.isPending]);

  return (
    <div className="flex h-[calc(100vh-8rem)] max-w-5xl mx-auto rounded-2xl overflow-hidden border border-slate-100 shadow-sm">
      {/* ── Sidebar ─────────────────────────────────────────────────────── */}
      <div
        className={`${
          sidebarOpen ? "flex" : "hidden"
        } md:flex flex-col w-64 bg-white border-r border-slate-100 flex-shrink-0`}
      >
        {/* Sidebar header */}
        <div className="px-3 py-3 border-b border-slate-100 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <RiHistoryLine size={16} className="text-slate-400" />
            <span className="text-xs font-black text-slate-600 uppercase tracking-wide">
              Clinical Chats
            </span>
          </div>
          <button
            onClick={newChat}
            className="flex items-center gap-1 bg-red-500 hover:bg-red-600 text-white text-[11px] font-black px-2.5 py-1.5 rounded-lg transition"
          >
            <RiAddLine size={13} /> New Chat
          </button>
        </div>

        {/* Sessions list */}
        <div className="flex-1 overflow-y-auto p-2 space-y-0.5">
          {sessions.length === 0 ? (
            <p className="text-[11px] text-slate-400 text-center py-6">
              No previous chats
            </p>
          ) : (
            sessions.map((s) => (
              <SessionItem
                key={s._id}
                session={s}
                isActive={s._id === activeSessionId}
                onClick={() => loadSession(s)}
              />
            ))
          )}
        </div>
      </div>

      {/* ── Chat area ────────────────────────────────────────────────────── */}
      <div className="flex-1 flex flex-col bg-slate-50 min-w-0">
        {/* Header */}
        <div className="bg-white border-b border-slate-100 px-4 py-3 flex items-center justify-between shadow-sm flex-shrink-0">
          <div className="flex items-center gap-3">
            {/* mobile sidebar toggle */}
            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="md:hidden p-1.5 hover:bg-slate-100 rounded-lg text-slate-500 transition"
            >
              {sidebarOpen ? <RiCloseLine size={18} /> : <RiMenuLine size={18} />}
            </button>
            <button
              onClick={onBack}
              className="p-1.5 hover:bg-slate-100 rounded-lg text-slate-500 transition"
            >
              <RiArrowLeftLine size={18} />
            </button>
            <div className="w-9 h-9 bg-red-500 rounded-full flex items-center justify-center text-white flex-shrink-0">
              <RiChatHeartFill size={18} />
            </div>
            <div>
              <p className="font-black text-slate-800 text-sm leading-tight">
                المساعد الطبي / Clinical Assistant
              </p>
              <div className="flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 bg-green-500 rounded-full" />
                <span className="text-[11px] text-green-600 font-semibold">Online</span>
              </div>
            </div>
          </div>
          {/* New chat — desktop */}
          <button
            onClick={newChat}
            className="hidden md:flex items-center gap-1.5 bg-slate-100 hover:bg-red-50 hover:text-red-600 text-slate-600 text-xs font-bold px-3 py-1.5 rounded-xl transition"
          >
            <RiAddLine size={14} /> New Chat
          </button>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4">
          {messages.map((m, i) => (
            <div
              key={i}
              className={`flex gap-3 ${m.role === "user" ? "flex-row-reverse" : ""}`}
            >
              {/* Avatar */}
              <div
                className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 text-white ${
                  m.role === "user" ? "bg-slate-300" : "bg-red-500"
                }`}
              >
                {m.role === "user" ? (
                  <RiUserLine size={15} className="text-slate-600" />
                ) : (
                  <RiChatHeartFill size={15} />
                )}
              </div>

              {/* Bubble */}
              <div
                className={`max-w-[80%] px-4 py-3 rounded-2xl text-sm ${
                  m.role === "user"
                    ? "bg-red-500 text-white rounded-tr-none"
                    : "bg-white shadow-sm border border-slate-100 text-slate-700 rounded-tl-none"
                }`}
              >
                {m.role === "assistant" && m.aiMetadata ? (
                  <AiMessageCard
                    content={m.content}
                    meta={m.aiMetadata}
                    onFollowUp={(q) => handleSend(q)}
                  />
                ) : (
                  <p className="whitespace-pre-line leading-relaxed">{m.content}</p>
                )}
              </div>
            </div>
          ))}

          {/* Typing indicator */}
          {sendMut.isPending && (
            <div className="flex gap-3">
              <div className="w-8 h-8 bg-red-500 rounded-full flex items-center justify-center text-white flex-shrink-0">
                <RiChatHeartFill size={15} />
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
        <div className="bg-white border-t border-slate-100 p-3 flex-shrink-0">
          <div className="flex items-end gap-2 bg-slate-50 rounded-xl px-4 py-2">
            <textarea
              ref={textareaRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="اكتب الأعراض هنا... / Describe symptoms..."
              rows={1}
              className="flex-1 bg-transparent outline-none text-sm text-slate-700 placeholder:text-slate-400 resize-none max-h-28 leading-relaxed py-1"
              disabled={sendMut.isPending}
              style={{ direction: "rtl" }}
            />
            <button
              onClick={() => handleSend()}
              disabled={!input.trim() || sendMut.isPending}
              className="w-9 h-9 bg-red-500 rounded-xl flex items-center justify-center text-white hover:bg-red-600 transition disabled:opacity-40 flex-shrink-0 mb-0.5"
            >
              <RiSendPlaneLine size={16} />
            </button>
          </div>
          <p className="text-[10px] text-slate-400 text-center mt-1.5">
            Not a substitute for professional medical advice. في حالات الطوارئ اتصل بالإسعاف.
          </p>
        </div>
      </div>
    </div>
  );
};

/* ══════════════════════════════════════════════════════════════════════════ */
/*  SCAN CHATBOT (unchanged)                                                  */
/* ══════════════════════════════════════════════════════════════════════════ */
const ScanChat = ({ onBack }) => {
  const [scanType, setScanType] = useState("Brain MRI");
  const [selectedFile, setSelectedFile] = useState(null);
  const [filePreview, setFilePreview] = useState(null);
  const [scanMessages, setScanMessages] = useState([
    {
      role: "bot",
      text: "Welcome to the Medical AI Scan Analyzer! Please select a scan type, upload an X-ray, MRI, or CT image, and click 'Run AI Scan Analysis' to process the image and generate a clinical diagnosis.",
    },
  ]);
  const bottomRef = useRef(null);
  const fileInputRef = useRef(null);

  const scanMut = useMutation({
    mutationFn: (formData) => analyzeScan(formData),
    onSuccess: (res) => {
      const result = res.data?.result;
      if (result) {
        setScanMessages((prev) => [
          ...prev,
          {
            role: "bot",
            isScanResult: true,
            imageUrl: result.imageUrl,
            scanType,
            label: result.label,
            confidence: result.confidence,
            reportAr: result.reportAr,
          },
        ]);
      } else {
        setScanMessages((prev) => [
          ...prev,
          { role: "bot", text: "Scan analysis completed, but no diagnostic data was returned." },
        ]);
      }
    },
    onError: (err) => {
      const errMsg = err.response?.data?.message || "Failed to analyze the medical image scan.";
      setScanMessages((prev) => [
        ...prev,
        { role: "bot", text: `Error analyzing scan: ${errMsg}` },
      ]);
    },
  });

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setSelectedFile(file);
      const reader = new FileReader();
      reader.onloadend = () => setFilePreview(reader.result);
      reader.readAsDataURL(file);
    }
  };

  const triggerScan = () => {
    if (!selectedFile) return;
    setScanMessages((prev) => [
      ...prev,
      { role: "user", isScanUpload: true, imageUrl: filePreview, scanType },
    ]);
    const formData = new FormData();
    formData.append("image", selectedFile);
    formData.append("scanType", scanType);
    scanMut.mutate(formData);
    setSelectedFile(null);
    setFilePreview(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const copyToClipboard = (text) => navigator.clipboard.writeText(text);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [scanMessages, scanMut.isPending]);

  return (
    <div className="flex flex-col h-[calc(100vh-8rem)] max-w-2xl mx-auto bg-slate-50 rounded-xl border border-slate-100 shadow-sm overflow-hidden">
      {/* Header */}
      <div className="bg-white border-b border-slate-100 px-5 py-4 flex items-center justify-between shadow-sm">
        <div className="flex items-center gap-3">
          <button onClick={onBack} className="p-2 hover:bg-slate-50 rounded-lg text-slate-500 transition">
            <RiArrowLeftLine size={20} />
          </button>
          <div className="w-10 h-10 rounded-full bg-primary flex items-center justify-center text-white">
            <RiBrainLine size={20} />
          </div>
          <div>
            <p className="font-black text-slate-800 text-sm">Medical AI Scan Analyzer</p>
            <div className="flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 bg-green-500 rounded-full" />
              <span className="text-xs text-green-600 font-semibold">Online</span>
            </div>
          </div>
        </div>
        <span className="text-xs font-bold px-3 py-1 bg-slate-100 rounded-full text-slate-600">
          Vision AI
        </span>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4">
        {scanMessages.map((m, i) => (
          <div key={i} className={`flex gap-3 ${m.role === "user" ? "flex-row-reverse" : ""}`}>
            <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${m.role === "bot" ? "bg-primary text-white" : "bg-slate-200 text-slate-500"}`}>
              {m.role === "bot" ? <RiBrainLine size={16} /> : <RiUserLine size={16} />}
            </div>

            {!m.isScanResult && !m.isScanUpload && (
              <div className={`max-w-[85%] px-4 py-3 rounded-2xl text-sm leading-relaxed whitespace-pre-line ${m.role === "bot" ? "bg-white shadow-sm border border-slate-100 text-slate-700 rounded-tl-none" : "bg-primary text-white rounded-tr-none"}`}>
                {m.text}
              </div>
            )}

            {m.isScanUpload && (
              <div className="max-w-[85%] bg-white rounded-2xl rounded-tr-none border border-slate-100 p-3 shadow-sm flex flex-col gap-2">
                <div className="relative rounded-lg overflow-hidden border border-slate-100 max-h-48 flex justify-center bg-slate-50">
                  <img src={m.imageUrl} alt="Uploaded Scan" className="object-contain max-h-48" />
                </div>
                <div className="flex items-center justify-between text-xs text-slate-500 border-t border-slate-50 pt-2 px-1">
                  <span className="font-bold text-slate-700">{m.scanType} Scan</span>
                  <span>Sent for Analysis</span>
                </div>
              </div>
            )}

            {m.isScanResult && (
              <div className="max-w-[85%] bg-white rounded-2xl rounded-tl-none border border-slate-100 p-4 shadow-md flex flex-col gap-3">
                <div className="flex items-center gap-2 text-primary font-bold text-sm pb-2 border-b border-slate-100">
                  <RiBrainLine size={18} />
                  <span>AI Scan Analysis Report</span>
                </div>
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div className="bg-slate-50 rounded-lg p-2 border border-slate-100">
                    <p className="text-slate-400 font-semibold mb-0.5">Scan Type</p>
                    <p className="text-slate-800 font-bold">{m.scanType}</p>
                  </div>
                  <div className="bg-slate-50 rounded-lg p-2 border border-slate-100">
                    <p className="text-slate-400 font-semibold mb-0.5">Diagnosis Label</p>
                    <p className={`font-bold ${m.label?.toLowerCase().includes("no tumor") || m.label?.toLowerCase().includes("non-covid") ? "text-green-600" : "text-red-500"}`}>{m.label}</p>
                  </div>
                </div>
                <div className="bg-slate-50 rounded-lg p-2.5 border border-slate-100 text-xs">
                  <div className="flex justify-between items-center mb-1.5">
                    <span className="text-slate-400 font-semibold">Confidence Score</span>
                    <span className="font-bold text-primary">{(m.confidence * 100).toFixed(2)}%</span>
                  </div>
                  <div className="w-full bg-slate-200 h-2 rounded-full overflow-hidden">
                    <div className="bg-primary h-full rounded-full transition-all duration-500" style={{ width: `${m.confidence * 100}%` }} />
                  </div>
                </div>
                <div className="relative bg-slate-50 rounded-lg p-3 border border-slate-100 text-xs leading-relaxed text-right font-sans" dir="rtl">
                  <button onClick={() => copyToClipboard(m.reportAr)} className="absolute top-2 left-2 p-1 bg-white border border-slate-200 rounded text-slate-500 hover:text-primary transition" title="Copy Arabic Report">
                    <RiFileList3Line size={12} />
                  </button>
                  <pre className="whitespace-pre-line text-slate-700 font-sans text-xs mt-1 leading-normal">{m.reportAr}</pre>
                </div>
                <div className="text-[10px] text-slate-400 text-center leading-relaxed">
                  ⚠️ This report is AI-generated for preliminary assessment only.
                </div>
              </div>
            )}
          </div>
        ))}

        {scanMut.isPending && (
          <div className="flex gap-3">
            <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center flex-shrink-0 text-white">
              <RiLoader2Line size={16} className="animate-spin" />
            </div>
            <div className="bg-white shadow-sm border border-slate-100 rounded-2xl rounded-tl-none px-4 py-3 flex flex-col gap-2 max-w-[85%]">
              <div className="flex items-center gap-2 text-xs font-semibold text-primary">
                <RiLoader2Line className="animate-spin" size={14} />
                <span>AI Computer Vision Pipeline Running...</span>
              </div>
              <p className="text-[11px] text-slate-500 leading-normal">Uploading scan and executing TensorFlow models...</p>
              <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
                <div className="bg-primary h-full w-2/3 animate-pulse rounded-full" />
              </div>
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Scan input */}
      <div className="bg-white border-t border-slate-100 p-3 shadow-sm">
        <div className="flex flex-col gap-3">
          <div
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => { e.preventDefault(); const f = e.dataTransfer.files[0]; if (f) { setSelectedFile(f); const r = new FileReader(); r.onloadend = () => setFilePreview(r.result); r.readAsDataURL(f); } }}
            onClick={() => fileInputRef.current?.click()}
            className={`border-2 border-dashed rounded-xl p-4 text-center cursor-pointer transition ${selectedFile ? "border-primary/50 bg-primary/5" : "border-slate-200 hover:border-primary/40 hover:bg-slate-50"}`}
          >
            <input type="file" ref={fileInputRef} onChange={handleFileChange} accept="image/jpeg,image/jpg,image/png" className="hidden" disabled={scanMut.isPending} />
            {filePreview ? (
              <div className="flex items-center justify-between gap-3 text-left">
                <div className="flex items-center gap-3">
                  <img src={filePreview} alt="Preview" className="w-12 h-12 object-cover rounded-lg border border-slate-200" />
                  <div>
                    <p className="text-xs font-bold text-slate-800 truncate max-w-[200px]">{selectedFile?.name}</p>
                    <p className="text-[10px] text-slate-400">{((selectedFile?.size || 0) / 1024 / 1024).toFixed(2)} MB • Ready to analyze</p>
                  </div>
                </div>
                <button onClick={(e) => { e.stopPropagation(); setSelectedFile(null); setFilePreview(null); }} className="text-xs font-bold text-red-500 hover:text-red-700 bg-red-50 hover:bg-red-100 px-2 py-1 rounded">Clear</button>
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center gap-1 text-slate-500">
                <RiUploadCloud2Line size={24} className="text-slate-400 mb-1" />
                <p className="text-xs font-bold">Click to upload or drag image here</p>
                <p className="text-[10px] text-slate-400">Supports JPG, JPEG, PNG scans (max 10MB)</p>
              </div>
            )}
          </div>
          <div className="flex gap-2">
            <div className="flex-1 bg-slate-50 border border-slate-200 rounded-xl px-3 py-1 flex flex-col justify-center">
              <span className="text-[9px] font-bold text-slate-400 uppercase">Scan Type</span>
              <select value={scanType} onChange={(e) => setScanType(e.target.value)} className="bg-transparent text-xs font-bold text-slate-700 outline-none w-full" disabled={scanMut.isPending}>
                <option value="Brain MRI">Brain MRI Scan (Tumor)</option>
                <option value="COVID CT">COVID CT Scan (COVID-19)</option>
              </select>
            </div>
            <button onClick={triggerScan} disabled={!selectedFile || scanMut.isPending} className="px-5 bg-primary text-white text-xs font-bold rounded-xl hover:opacity-90 transition disabled:opacity-40 flex items-center gap-1.5">
              <RiFileList3Line size={14} />
              <span>Run AI Scan Analysis</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

/* ══════════════════════════════════════════════════════════════════════════ */
/*  MODE SELECTION HOME                                                       */
/* ══════════════════════════════════════════════════════════════════════════ */
const ChatbotPage = () => {
  const [mode, setMode] = useState(null); // null | "symptoms" | "scan"

  if (mode === "symptoms") return <SymptomsChat onBack={() => setMode(null)} />;
  if (mode === "scan") return <ScanChat onBack={() => setMode(null)} />;

  return (
    <div className="flex flex-col items-center justify-center h-[calc(100vh-8rem)] max-w-2xl mx-auto px-4">
      <div className="text-center mb-8">
        <div className="w-16 h-16 bg-primary/10 text-primary rounded-full flex items-center justify-center mx-auto mb-4">
          <RiChatHeartFill size={36} className="animate-pulse" />
        </div>
        <h1 className="text-3xl font-black text-slate-800 tracking-tight mb-2">
          MedBridge AI Assistant
        </h1>
        <p className="text-slate-500 max-w-sm mx-auto text-sm">
          Select a specialized medical assistant to begin.
        </p>
      </div>

      <div className="flex flex-col gap-4 w-full">
        {/* Scan */}
        <div
          onClick={() => setMode("scan")}
          className="group cursor-pointer bg-white rounded-2xl border border-slate-100 shadow-sm p-5 hover:shadow-md hover:border-primary/40 transition duration-300"
        >
          <div className="flex items-start gap-4">
            <div className="w-10 h-10 bg-primary/10 rounded-xl flex items-center justify-center text-primary group-hover:bg-primary group-hover:text-white transition duration-300">
              <RiBrainLine size={22} />
            </div>
            <div className="flex-1">
              <h2 className="text-base font-bold text-slate-800 mb-1 group-hover:text-primary transition duration-300">
                Scan X-Rays / Medical Images
              </h2>
              <p className="text-xs text-slate-500 leading-relaxed">
                Upload Brain MRI or COVID CT scans for automated diagnosis, confidence scoring, and Arabic medical reports.
              </p>
            </div>
          </div>
        </div>

        {/* Symptoms */}
        <div
          onClick={() => setMode("symptoms")}
          className="group cursor-pointer bg-white rounded-2xl border border-slate-100 shadow-sm p-5 hover:shadow-md hover:border-red-400/40 transition duration-300"
        >
          <div className="flex items-start gap-4">
            <div className="w-10 h-10 bg-red-50 rounded-xl flex items-center justify-center text-red-500 group-hover:bg-red-500 group-hover:text-white transition duration-300">
              <RiChatHeartFill size={22} />
            </div>
            <div className="flex-1">
              <h2 className="text-base font-bold text-slate-800 mb-1 group-hover:text-red-500 transition duration-300">
                Discuss Symptoms — المساعد الطبي
              </h2>
              <p className="text-xs text-slate-500 leading-relaxed">
                Describe symptoms in Arabic or English. Get AI-powered diagnosis, urgency level, specialist recommendations, precautions, and multi-turn follow-up.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ChatbotPage;
