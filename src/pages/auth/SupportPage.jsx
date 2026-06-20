import { useState } from "react";
import { Link } from "react-router-dom";
import {
  RiArrowLeftLine,
  RiCustomerServiceLine,
  RiMailLine,
  RiQuestionLine,
  RiBook2Line,
  RiDropLine,
  RiHospitalLine,
  RiCheckLine,
  RiArrowRightLine,
  RiChatSmile2Line,
} from "react-icons/ri";

const FAQ = [
  {
    q: "How do I register as a blood donor?",
    a: "Click 'Register' on the home page, fill in your details, verify your email, and complete your medical record. MedBridge will automatically calculate your eligibility.",
  },
  {
    q: "How long does it take to get matched with a hospital?",
    a: "Once you submit a donation request, our system instantly finds eligible donors in the area. Hospitals typically confirm within 24–48 hours.",
  },
  {
    q: "Can I delete my medical reports?",
    a: "Yes. Go to your profile, navigate to Medical Reports, and click the delete button next to any report you wish to remove.",
  },
  {
    q: "How does MedBridge notify me when blood is needed urgently?",
    a: "Hospitals can send emergency alerts to all eligible donors in their area. You will receive an in-app notification and can check the Blood Board for active requests.",
  },
  {
    q: "Is my medical information secure?",
    a: "Absolutely. All data is encrypted in transit (TLS/HTTPS) and at rest. Passwords are hashed with bcrypt and we never share your data without your consent. See our Privacy Policy for details.",
  },
  {
    q: "How does the blood compatibility checker work?",
    a: "Once you add your blood type to your medical record, MedBridge uses standard ABO/Rh compatibility rules to show you which blood types you can donate to and receive from.",
  },
  {
    q: "What if I need to reschedule a donation appointment?",
    a: "You will receive a reschedule link via email when your appointment is confirmed. You can also contact the hospital directly through the Appointments page.",
  },
  {
    q: "How do I register my hospital on MedBridge?",
    a: "Go to 'Join Network' in the footer and fill out the hospital registration form. Our admin team will review and approve your application within 1–3 business days.",
  },
];

const TOPICS = [
  { icon: RiDropLine, title: "Blood Donation", desc: "Eligibility, scheduling, and donation process" },
  { icon: RiHospitalLine, title: "Hospital Network", desc: "Joining, managing inventory, sending alerts" },
  { icon: RiBook2Line, title: "Account & Privacy", desc: "Profile, security, and data management" },
  { icon: RiChatSmile2Line, title: "AI Assistant", desc: "Using our MedBot chatbot for instant help" },
];

const SupportPage = () => {
  const [openFaq, setOpenFaq] = useState(null);
  const [formData, setFormData] = useState({ name: "", email: "", subject: "", message: "" });
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    setSubmitted(true);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-red-50/30">
      {/* Hero */}
      <div className="bg-gradient-to-r from-[#b7131a] to-[#db322f] text-white py-16 px-6">
        <div className="max-w-4xl mx-auto">
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-white/70 hover:text-white text-sm mb-6 transition-colors"
          >
            <RiArrowLeftLine size={16} /> Back to Home
          </Link>
          <div className="flex items-center gap-4 mb-4">
            <div className="w-14 h-14 bg-white/20 rounded-2xl flex items-center justify-center">
              <RiCustomerServiceLine size={28} className="text-white" />
            </div>
            <div>
              <h1 className="text-3xl md:text-4xl font-black">Support Center</h1>
              <p className="text-white/70 text-sm mt-1">How can we help you today?</p>
            </div>
          </div>
          <p className="text-white/80 max-w-2xl leading-relaxed">
            Find answers to common questions, browse our help topics, or send us a message and our
            support team will get back to you promptly.
          </p>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-4xl mx-auto px-6 py-12 space-y-10">

        {/* Quick topic cards */}
        <div>
          <h2 className="text-xl font-black text-slate-800 mb-4">Browse Help Topics</h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {TOPICS.map(({ icon: Icon, title, desc }) => (
              <div key={title} className="bg-white rounded-xl border border-slate-100 shadow-sm p-5 hover:border-[#db322f]/30 hover:shadow-md transition-all cursor-pointer group">
                <div className="w-10 h-10 bg-red-50 rounded-xl flex items-center justify-center mb-3 group-hover:bg-red-100 transition-colors">
                  <Icon size={20} className="text-[#db322f]" />
                </div>
                <h3 className="font-bold text-slate-800 text-sm mb-1">{title}</h3>
                <p className="text-xs text-slate-500 leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </div>

        {/* MedBot promo */}
        <div className="bg-gradient-to-r from-slate-800 to-slate-900 rounded-2xl p-6 flex flex-col sm:flex-row items-center gap-6">
          <div className="w-16 h-16 bg-[#db322f]/20 rounded-2xl flex items-center justify-center flex-shrink-0">
            <RiChatSmile2Line size={32} className="text-[#db322f]" />
          </div>
          <div className="text-center sm:text-left">
            <h3 className="text-[#db322f] font-black text-lg mb-1">Try MedBot — Our AI Assistant</h3>
            <p className="text-slate-400 text-sm leading-relaxed">
              Get instant answers about eligibility, blood types, donation process, and more — available 24/7.
            </p>
          </div>
          <Link
            to="/login"
            className="flex-shrink-0 inline-flex items-center gap-2 bg-[#db322f] text-white font-bold px-5 py-2.5 rounded-xl hover:bg-[#b7131a] transition-colors"
          >
            Chat Now <RiArrowRightLine size={16} />
          </Link>
        </div>

        {/* FAQ */}
        <div>
          <div className="flex items-center gap-3 mb-6">
            <RiQuestionLine size={22} className="text-[#db322f]" />
            <h2 className="text-xl font-black text-slate-800">Frequently Asked Questions</h2>
          </div>
          <div className="space-y-3">
            {FAQ.map((item, i) => (
              <div key={i} className="bg-white rounded-xl border border-slate-100 shadow-sm overflow-hidden">
                <button
                  onClick={() => setOpenFaq(openFaq === i ? null : i)}
                  className="w-full flex items-center justify-between px-5 py-4 text-left hover:bg-slate-50 transition-colors"
                >
                  <span className="font-semibold text-slate-800 text-sm pr-4">{item.q}</span>
                  <span className={`text-[#db322f] transition-transform ${openFaq === i ? "rotate-45" : ""}`}>
                    <RiArrowRightLine size={18} />
                  </span>
                </button>
                {openFaq === i && (
                  <div className="px-5 pb-4 text-sm text-slate-600 leading-relaxed border-t border-slate-100 pt-3">
                    {item.a}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Contact Form */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
          <div className="flex items-center gap-3 px-6 py-4 border-b border-slate-100 bg-slate-50">
            <RiMailLine size={20} className="text-[#db322f]" />
            <h2 className="font-black text-slate-800">Contact Support</h2>
          </div>
          <div className="p-6">
            {submitted ? (
              <div className="text-center py-8">
                <div className="w-16 h-16 bg-green-50 rounded-full flex items-center justify-center mx-auto mb-4">
                  <RiCheckLine size={32} className="text-green-500" />
                </div>
                <h3 className="text-xl font-black text-slate-800 mb-2">Message Sent!</h3>
                <p className="text-slate-500 text-sm">
                  Thank you for reaching out. Our team will respond to <strong>{formData.email}</strong> within 24 hours.
                </p>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs font-bold text-slate-500 uppercase tracking-wide block mb-1.5">
                      Your Name *
                    </label>
                    <input
                      required
                      type="text"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      placeholder="John Doe"
                      className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-[#db322f] transition-colors"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-bold text-slate-500 uppercase tracking-wide block mb-1.5">
                      Email Address *
                    </label>
                    <input
                      required
                      type="email"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      placeholder="you@example.com"
                      className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-[#db322f] transition-colors"
                    />
                  </div>
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-500 uppercase tracking-wide block mb-1.5">
                    Subject *
                  </label>
                  <input
                    required
                    type="text"
                    value={formData.subject}
                    onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                    placeholder="e.g. Question about donation eligibility"
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-[#db322f] transition-colors"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-500 uppercase tracking-wide block mb-1.5">
                    Message *
                  </label>
                  <textarea
                    required
                    rows={5}
                    value={formData.message}
                    onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                    placeholder="Describe your issue or question in detail..."
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-[#db322f] transition-colors resize-none"
                  />
                </div>
                <button
                  type="submit"
                  className="w-full bg-[#db322f] text-white font-black py-3 rounded-xl hover:bg-[#b7131a] transition-colors flex items-center justify-center gap-2"
                >
                  <RiMailLine size={18} /> Send Message
                </button>
              </form>
            )}
          </div>
        </div>

        {/* Direct contact */}
        <div className="grid sm:grid-cols-3 gap-4">
          {[
            { label: "Email", value: "support@medbridge.eg", icon: RiMailLine },
            { label: "Working Hours", value: "Sun – Thu: 9am – 6pm (EGY)", icon: RiCustomerServiceLine },
            { label: "Emergency", value: "For medical emergencies, call 123", icon: RiDropLine },
          ].map(({ label, value, icon: Icon }) => (
            <div key={label} className="bg-white rounded-xl border border-slate-100 shadow-sm p-4 text-center">
              <Icon size={22} className="text-[#db322f] mx-auto mb-2" />
              <p className="text-xs font-bold text-slate-400 uppercase tracking-wide mb-1">{label}</p>
              <p className="text-sm font-semibold text-slate-700">{value}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default SupportPage;
