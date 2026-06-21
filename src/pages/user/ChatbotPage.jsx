import { useState, useRef, useEffect } from "react";
import { useMutation } from "@tanstack/react-query";
import { analyzeMessage, analyzeScan } from "../../api/chatbot.api";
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
} from "react-icons/ri";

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

/* ── urgency colour helper ─────────────────────────────────────── */
const urgencyStyle = (level) => {
  const l = (level || "").toLowerCase();
  if (l === "emergency" || l === "high") return "bg-red-50 border-red-200 text-red-700";
  if (l === "medium" || l === "moderate") return "bg-amber-50 border-amber-200 text-amber-700";
  return "bg-green-50 border-green-200 text-green-700";
};

/* ── Rich AI response card ─────────────────────────────────────── */
const AiResponseCard = ({ data }) => {
  if (!data || typeof data !== "object") return null;
  const {
    answer,
    possible_diagnosis,
    display_diagnosis_ar,
    confidence,
    urgency_level,
    suggested_doctor,
    display_doctor_ar,
    precautions = [],
    follow_up_questions = [],
    mode,
  } = data;

  const isEmergency = (urgency_level || "").toLowerCase() === "emergency";

  return (
    <div className="space-y-3">
      {/* Emergency banner */}
      {isEmergency && (
        <div className="flex items-center gap-2 bg-red-100 border border-red-300 rounded-xl px-3 py-2">
          <RiAlertLine size={16} className="text-red-600 flex-shrink-0" />
          <span className="text-xs font-black text-red-700">⚠️ Emergency — seek immediate medical attention</span>
        </div>
      )}

      {/* Main answer */}
      <div className="text-sm text-slate-700 leading-relaxed whitespace-pre-line">{answer}</div>

      {/* Diagnosis + urgency row */}
      {(possible_diagnosis || urgency_level) && (
        <div className="grid grid-cols-2 gap-2">
          {possible_diagnosis && (
            <div className="bg-slate-50 border border-slate-100 rounded-lg p-2.5">
              <p className="text-[10px] font-black text-slate-400 uppercase mb-1 flex items-center gap-1">
                <RiStethoscopeLine size={11} /> Possible Diagnosis
              </p>
              <p className="text-xs font-bold text-slate-800">{display_diagnosis_ar || possible_diagnosis}</p>
              {confidence > 0 && (
                <div className="mt-1.5">
                  <div className="flex justify-between text-[10px] text-slate-400 mb-0.5">
                    <span>Confidence</span><span>{(confidence * 100).toFixed(0)}%</span>
                  </div>
                  <div className="w-full bg-slate-200 h-1.5 rounded-full">
                    <div className="bg-red-500 h-full rounded-full" style={{ width: `${confidence * 100}%` }} />
                  </div>
                </div>
              )}
            </div>
          )}
          {urgency_level && (
            <div className={`border rounded-lg p-2.5 ${urgencyStyle(urgency_level)}`}>
              <p className="text-[10px] font-black uppercase mb-1 opacity-70">Urgency</p>
              <p className="text-xs font-black capitalize">{urgency_level}</p>
              {(suggested_doctor || display_doctor_ar) && (
                <p className="text-[10px] mt-1 opacity-80">
                  See: {display_doctor_ar || suggested_doctor}
                </p>
              )}
            </div>
          )}
        </div>
      )}

      {/* Precautions */}
      {precautions.length > 0 && (
        <div className="bg-blue-50 border border-blue-100 rounded-lg p-3">
          <p className="text-[10px] font-black text-blue-600 uppercase mb-1.5 flex items-center gap-1">
            <RiShieldLine size={11} /> Precautions
          </p>
          <ul className="space-y-1">
            {precautions.map((p, i) => (
              <li key={i} className="text-xs text-slate-700 flex items-start gap-1.5">
                <span className="text-blue-400 mt-0.5 flex-shrink-0">•</span>{p}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Follow-up questions */}
      {follow_up_questions.length > 0 && (
        <div className="space-y-1">
          <p className="text-[10px] font-black text-slate-400 uppercase flex items-center gap-1">
            <RiQuestionLine size={11} /> Follow-up
          </p>
          <div className="flex flex-wrap gap-1.5">
            {follow_up_questions.map((q, i) => (
              <span key={i} className="text-[11px] bg-slate-100 text-slate-600 px-2 py-1 rounded-full border border-slate-200">
                {q}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

const ChatbotPage = () => {
  const [mode, setMode] = useState(null); // null, "scan", "symptoms"
  const [scanType, setScanType] = useState("Brain MRI");
  const [selectedFile, setSelectedFile] = useState(null);
  const [filePreview, setFilePreview] = useState(null);

  // conversation history for multi-turn context (AI service format)
  const [chatHistory, setChatHistory] = useState([]);

  const [symptomsMessages, setSymptomsMessages] = useState([
    {
      role: "bot",
      text: "مرحباً! أنا المساعد الطبي من MedBridge. يمكنك وصف أعراضك باللغة العربية أو الإنجليزية وسأساعدك.\n\nHello! I'm the MedBridge Clinical Assistant. Describe your symptoms in Arabic or English and I'll help you.",
    },
  ]);

  const [scanMessages, setScanMessages] = useState([
    {
      role: "bot",
      text: "Welcome to the Medical AI Scan Analyzer! Please select a scan type, upload an X-ray, MRI, or CT image, and click 'Run AI Scan Analysis' to process the image and generate a clinical diagnosis.",
    },
  ]);

  const [input, setInput] = useState("");
  const [localIsTyping, setLocalIsTyping] = useState(false);
  const bottomRef = useRef(null);
  const fileInputRef = useRef(null);

  // Text message mutation
  const messageMut = useMutation({
    mutationFn: ({ message, history }) => analyzeMessage({ message, history }),
    onSuccess: (res, variables) => {
      const aiData = res.data?.reply || res.data;
      const answer = aiData?.answer || res.data?.recommendations || "Sorry, I couldn't process that.";

      // Update history for next turn
      setChatHistory((prev) => [
        ...prev,
        { role: "user", content: variables.message },
        { role: "assistant", content: answer },
      ]);

      setSymptomsMessages((prev) => [
        ...prev,
        { role: "bot", aiData: typeof aiData === "object" ? aiData : null, text: typeof aiData === "string" ? aiData : null },
      ]);
    },
    onError: () =>
      setSymptomsMessages((prev) => [
        ...prev,
        { role: "bot", text: "Sorry, I could not process that. Please try again." },
      ]),
  });

  // Scan analysis mutation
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
            scanType: scanType,
            label: result.label,
            confidence: result.confidence,
            reportAr: result.reportAr,
          },
        ]);
      } else {
        setScanMessages((prev) => [
          ...prev,
          {
            role: "bot",
            text: "Scan analysis completed, but no diagnostic data was returned.",
          },
        ]);
      }
    },
    onError: (err) => {
      const errMsg = err.response?.data?.message || "Failed to analyze the medical image scan.";
      setScanMessages((prev) => [
        ...prev,
        {
          role: "bot",
          text: `Error analyzing scan: ${errMsg}`,
        },
      ]);
    },
  });

  const sendTextMessage = (text) => {
    const msg = text || input.trim();
    if (!msg) return;
    setSymptomsMessages((prev) => [...prev, { role: "user", text: msg }]);
    setInput("");

    const matchedQuestion = Object.keys(SUGGESTION_ANSWERS).find(
      (q) => q.toLowerCase() === msg.toLowerCase().trim()
    );

    if (matchedQuestion) {
      setLocalIsTyping(true);
      setTimeout(() => {
        setSymptomsMessages((prev) => [
          ...prev,
          { role: "bot", text: SUGGESTION_ANSWERS[matchedQuestion] },
        ]);
        setLocalIsTyping(false);
      }, 1000);
    } else {
      messageMut.mutate({ message: msg, history: chatHistory });
    }
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setSelectedFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setFilePreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleDragOver = (e) => {
    e.preventDefault();
  };

  const handleDrop = (e) => {
    e.preventDefault();
    const file = e.dataTransfer.files[0];
    if (file) {
      setSelectedFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setFilePreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const triggerScan = () => {
    if (!selectedFile) return;

    // Add user message with upload preview
    setScanMessages((prev) => [
      ...prev,
      {
        role: "user",
        isScanUpload: true,
        imageUrl: filePreview,
        scanType: scanType,
      },
    ]);

    const formData = new FormData();
    formData.append("image", selectedFile);
    formData.append("scanType", scanType);

    scanMut.mutate(formData);

    // Reset selection
    setSelectedFile(null);
    setFilePreview(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
  };

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [symptomsMessages, scanMessages, messageMut.isPending, scanMut.isPending, localIsTyping]);

  const showLoading = messageMut.isPending || localIsTyping;
  const currentMessages = mode === "scan" ? scanMessages : symptomsMessages;

  // Mode selection screen
  if (mode === null) {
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
            Select a specialized medical assistant option to begin your clinical session.
          </p>
        </div>

        <div className="flex flex-col gap-4 w-full">
          {/* Option 1: Scan AI Analyzer */}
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
                  Upload Brain MRI scans or COVID CT scans for automated diagnosis, confidence scoring, and structured Arabic medical reports.
                </p>
              </div>
            </div>
          </div>

          {/* Option 2: Discuss Symptoms */}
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
                  Discuss Symptoms (Clinical Chat)
                </h2>
                <p className="text-xs text-slate-500 leading-relaxed">
                  Describe symptoms in Arabic or English. Get AI-powered diagnosis suggestions, urgency level, specialist recommendations, and precautions.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-[calc(100vh-8rem)] max-w-2xl mx-auto bg-slate-50 rounded-xl border border-slate-100 shadow-sm overflow-hidden">
      {/* Header */}
      <div className="bg-white border-b border-slate-100 px-5 py-4 flex items-center justify-between shadow-sm">
        <div className="flex items-center gap-3">
          <button
            onClick={() => setMode(null)}
            className="p-2 hover:bg-slate-50 rounded-lg text-slate-500 hover:text-slate-700 transition"
            title="Switch Assistant Mode"
          >
            <RiArrowLeftLine size={20} />
          </button>
          <div className={`w-10 h-10 rounded-full flex items-center justify-center text-white ${mode === "scan" ? "bg-primary" : "bg-red-500"}`}>
            {mode === "scan" ? <RiBrainLine size={20} /> : <RiChatHeartFill size={20} />}
          </div>
          <div>
            <p className="font-black text-slate-800 text-sm">
              {mode === "scan" ? "Medical AI Scan Analyzer" : "Clinical Symptom Assistant"}
            </p>
            <div className="flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 bg-green-500 rounded-full" />
              <span className="text-xs text-green-600 font-semibold">Online</span>
            </div>
          </div>
        </div>
        <span className="text-xs font-bold px-3 py-1 bg-slate-100 rounded-full text-slate-600">
          {mode === "scan" ? "Vision AI" : "Clinical Chat"}
        </span>
      </div>

      {/* Messages / Discussion Flow */}
      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4">
        {/* Symptoms Suggestions */}
        {mode === "symptoms" && currentMessages.length === 1 && (
          <div className="flex flex-wrap gap-2 mb-2">
            {SUGGESTIONS.map((s) => (
              <button
                key={s}
                onClick={() => sendTextMessage(s)}
                className="text-xs font-semibold px-3 py-1.5 bg-white border border-slate-200 rounded-full text-slate-600 hover:border-primary hover:text-primary transition"
              >
                {s}
              </button>
            ))}
          </div>
        )}

        {/* Message Rendering */}
        {currentMessages.map((m, i) => (
          <div
            key={i}
            className={`flex gap-3 ${m.role === "user" ? "flex-row-reverse" : ""}`}
          >
            <div
              className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${
                m.role === "bot"
                  ? mode === "scan"
                    ? "bg-primary text-white"
                    : "bg-red-500 text-white"
                  : "bg-slate-200 text-slate-500"
              }`}
            >
              {m.role === "bot" ? (
                mode === "scan" ? (
                  <RiBrainLine size={16} />
                ) : (
                  <RiChatHeartFill size={16} />
                )
              ) : (
                <RiUserLine size={16} />
              )}
            </div>

            {/* Render Standard Text message */}
            {!m.isScanResult && !m.isScanUpload && (
              <div
                className={`max-w-[85%] px-4 py-3 rounded-2xl text-sm leading-relaxed whitespace-pre-line ${
                  m.role === "bot"
                    ? "bg-white shadow-sm border border-slate-100 text-slate-700 rounded-tl-none"
                    : mode === "scan"
                    ? "bg-primary text-white rounded-tr-none"
                    : "bg-red-500 text-white rounded-tr-none"
                }`}
              >
                {m.role === "bot" && m.aiData
                  ? <AiResponseCard data={m.aiData} />
                  : m.text
                }
              </div>
            )}

            {/* Render User Scan Upload confirmation message */}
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

            {/* Render AI Scan Analysis Report message */}
            {m.isScanResult && (
              <div className="max-w-[85%] bg-white rounded-2xl rounded-tl-none border border-slate-100 p-4 shadow-md flex flex-col gap-3">
                <div className="flex items-center gap-2 text-primary font-bold text-sm pb-2 border-b border-slate-100">
                  <RiBrainLine size={18} />
                  <span>AI Scan Analysis Report</span>
                </div>
                
                {/* Result Badges */}
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div className="bg-slate-50 rounded-lg p-2 border border-slate-100">
                    <p className="text-slate-400 font-semibold mb-0.5">Scan Type</p>
                    <p className="text-slate-800 font-bold">{m.scanType}</p>
                  </div>
                  <div className="bg-slate-50 rounded-lg p-2 border border-slate-100">
                    <p className="text-slate-400 font-semibold mb-0.5">Diagnosis Label</p>
                    <p className={`font-bold ${m.label.toLowerCase().includes('no tumor') || m.label.toLowerCase().includes('non-covid') ? 'text-green-600' : 'text-red-500'}`}>{m.label}</p>
                  </div>
                </div>

                {/* Confidence Bar */}
                <div className="bg-slate-50 rounded-lg p-2.5 border border-slate-100 text-xs">
                  <div className="flex justify-between items-center mb-1.5">
                    <span className="text-slate-400 font-semibold">Confidence Score</span>
                    <span className="font-bold text-primary">{(m.confidence * 100).toFixed(2)}%</span>
                  </div>
                  <div className="w-full bg-slate-200 h-2 rounded-full overflow-hidden">
                    <div 
                      className="bg-primary h-full rounded-full transition-all duration-500" 
                      style={{ width: `${m.confidence * 100}%` }}
                    />
                  </div>
                </div>

                {/* Arabic Report Details */}
                <div className="relative bg-slate-50 rounded-lg p-3 border border-slate-100 text-xs leading-relaxed text-right font-sans" dir="rtl">
                  <button 
                    onClick={() => copyToClipboard(m.reportAr)}
                    className="absolute top-2 left-2 p-1 bg-white border border-slate-200 rounded text-slate-500 hover:text-primary transition"
                    title="Copy Arabic Report"
                  >
                    <RiFileList3Line size={12} />
                  </button>
                  <pre className="whitespace-pre-line text-slate-700 font-sans text-xs mt-1 leading-normal">
                    {m.reportAr}
                  </pre>
                </div>

                <div className="text-[10px] text-slate-400 text-center leading-relaxed">
                  ⚠️ This report is AI-generated for preliminary assessment. It does not replace professional medical advice.
                </div>
              </div>
            )}
          </div>
        ))}

        {/* Typing indicators */}
        {showLoading && (
          <div className="flex gap-3">
            <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 text-white ${mode === "scan" ? "bg-primary" : "bg-red-500"}`}>
              {mode === "scan" ? <RiBrainLine size={16} /> : <RiChatHeartFill size={16} />}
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

        {/* Scan Running Indicator */}
        {scanMut.isPending && (
          <div className="flex gap-3">
            <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center flex-shrink-0 text-white animate-spin">
              <RiLoader2Line size={16} />
            </div>
            <div className="bg-white shadow-sm border border-slate-100 rounded-2xl rounded-tl-none px-4 py-3 flex flex-col gap-2 max-w-[85%]">
              <div className="flex items-center gap-2 text-xs font-semibold text-primary">
                <RiLoader2Line className="animate-spin" size={14} />
                <span>AI Computer Vision Pipeline Running...</span>
              </div>
              <p className="text-[11px] text-slate-500 leading-normal">
                Uploading medical scan to Cloudinary, preprocessing image to (224, 224, 3), and executing TensorFlow models...
              </p>
              <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
                <div className="bg-primary h-full w-2/3 animate-pulse rounded-full" />
              </div>
            </div>
          </div>
        )}

        <div ref={bottomRef} />
      </div>

      {/* Input panel depending on current mode */}
      <div className="bg-white border-t border-slate-100 p-3 shadow-sm">
        {mode === "symptoms" && (
          <div className="flex items-center gap-2 bg-slate-50 rounded-xl px-4 py-2">
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && !e.shiftKey && sendTextMessage()}
              placeholder="Ask about symptoms, eligibility, or compatible types..."
              className="flex-1 bg-transparent outline-none text-sm text-slate-700 placeholder:text-slate-400"
              disabled={showLoading}
            />
            <button
              onClick={() => sendTextMessage()}
              disabled={!input.trim() || showLoading}
              className="w-9 h-9 bg-red-500 rounded-xl flex items-center justify-center text-white hover:opacity-90 transition disabled:opacity-40"
            >
              <RiSendPlaneLine size={16} />
            </button>
          </div>
        )}

        {mode === "scan" && (
          <div className="flex flex-col gap-3">
            {/* File dropzone / Upload interface */}
            <div 
              onDragOver={handleDragOver}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
              className={`border-2 border-dashed rounded-xl p-4 text-center cursor-pointer transition ${
                selectedFile 
                  ? "border-primary/50 bg-primary/5" 
                  : "border-slate-200 hover:border-primary/40 hover:bg-slate-50"
              }`}
            >
              <input
                type="file"
                ref={fileInputRef}
                onChange={handleFileChange}
                accept="image/jpeg,image/jpg,image/png"
                className="hidden"
                disabled={scanMut.isPending}
              />
              
              {filePreview ? (
                <div className="flex items-center justify-between gap-3 text-left">
                  <div className="flex items-center gap-3">
                    <img 
                      src={filePreview} 
                      alt="Preview" 
                      className="w-12 h-12 object-cover rounded-lg border border-slate-200" 
                    />
                    <div>
                      <p className="text-xs font-bold text-slate-800 truncate max-w-[200px]">
                        {selectedFile?.name}
                      </p>
                      <p className="text-[10px] text-slate-400">
                        {((selectedFile?.size || 0) / 1024 / 1024).toFixed(2)} MB • Ready to analyze
                      </p>
                    </div>
                  </div>
                  <button 
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelectedFile(null);
                      setFilePreview(null);
                    }}
                    className="text-xs font-bold text-red-500 hover:text-red-700 bg-red-50 hover:bg-red-100 px-2 py-1 rounded"
                  >
                    Clear
                  </button>
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center gap-1 text-slate-500">
                  <RiUploadCloud2Line size={24} className="text-slate-400 mb-1" />
                  <p className="text-xs font-bold">Click to upload or drag image here</p>
                  <p className="text-[10px] text-slate-400">Supports JPG, JPEG, PNG scans (max 10MB)</p>
                </div>
              )}
            </div>

            {/* Controls */}
            <div className="flex gap-2">
              <div className="flex-1 bg-slate-50 border border-slate-200 rounded-xl px-3 py-1 flex flex-col justify-center">
                <span className="text-[9px] font-bold text-slate-400 uppercase">Scan Type</span>
                <select
                  value={scanType}
                  onChange={(e) => setScanType(e.target.value)}
                  className="bg-transparent text-xs font-bold text-slate-700 outline-none w-full"
                  disabled={scanMut.isPending}
                >
                  <option value="Brain MRI">Brain MRI Scan (Tumor)</option>
                  <option value="COVID CT">COVID CT Scan (COVID-19)</option>
                </select>
              </div>

              <button
                onClick={triggerScan}
                disabled={!selectedFile || scanMut.isPending}
                className="px-5 bg-primary text-white text-xs font-bold rounded-xl hover:opacity-90 transition disabled:opacity-40 flex items-center gap-1.5"
              >
                <RiFileList3Line size={14} />
                <span>Run AI Scan Analysis</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ChatbotPage;
