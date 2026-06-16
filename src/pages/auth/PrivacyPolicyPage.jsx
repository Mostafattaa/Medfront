import { Link } from "react-router-dom";
import {
  RiShieldCheckLine,
  RiLockLine,
  RiDatabase2Line,
  RiUserLine,
  RiMailLine,
  RiArrowLeftLine,
  RiEyeLine,
  RiDeleteBinLine,
} from "react-icons/ri";

const Section = ({ icon: Icon, title, children, accent = "#db322f" }) => (
  <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
    <div className="flex items-center gap-3 px-6 py-4 border-b border-slate-100" style={{ background: `${accent}08` }}>
      <div className="w-9 h-9 rounded-lg flex items-center justify-center" style={{ background: `${accent}15` }}>
        <Icon size={18} style={{ color: accent }} />
      </div>
      <h2 className="font-black text-slate-800 text-base">{title}</h2>
    </div>
    <div className="px-6 py-5 text-sm text-slate-600 leading-relaxed space-y-3">{children}</div>
  </div>
);

const PrivacyPolicyPage = () => {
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
              <RiShieldCheckLine size={28} className="text-white" />
            </div>
            <div>
              <h1 className="text-3xl md:text-4xl font-black">Privacy Policy</h1>
              <p className="text-white/70 text-sm mt-1">Last updated: June 2025</p>
            </div>
          </div>
          <p className="text-white/80 max-w-2xl leading-relaxed">
            At MedBridge, your privacy is our priority. This policy explains how we collect, use,
            and protect your personal and medical information on our platform.
          </p>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-4xl mx-auto px-6 py-12 space-y-6">
        <Section icon={RiDatabase2Line} title="Information We Collect">
          <p>We collect the following types of information to provide our blood donation matching services:</p>
          <ul className="list-none space-y-2 mt-2">
            {[
              "Personal details: name, date of birth, email address, and phone number.",
              "Medical information: blood type, weight, hemoglobin levels, donation history, and eligibility data.",
              "Account credentials: encrypted passwords and authentication tokens.",
              "Uploaded documents: medical reports stored securely via Cloudinary.",
              "Usage data: login timestamps, request history, and appointment records.",
            ].map((item, i) => (
              <li key={i} className="flex items-start gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-[#db322f] mt-2 flex-shrink-0" />
                {item}
              </li>
            ))}
          </ul>
        </Section>

        <Section icon={RiEyeLine} title="How We Use Your Information" accent="#0060a8">
          <p>Your data is used exclusively to facilitate blood and plasma donation services:</p>
          <ul className="list-none space-y-2 mt-2">
            {[
              "Matching eligible donors with hospitals requesting blood.",
              "Calculating and displaying your real-time donation eligibility.",
              "Scheduling and managing donation appointments.",
              "Sending critical blood request alerts to nearby donors.",
              "Maintaining an immutable donation history on our blockchain ledger.",
              "Improving the MedBridge platform through anonymized analytics.",
            ].map((item, i) => (
              <li key={i} className="flex items-start gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-[#0060a8] mt-2 flex-shrink-0" />
                {item}
              </li>
            ))}
          </ul>
        </Section>

        <Section icon={RiLockLine} title="Data Security">
          <p>
            We implement industry-standard security measures to protect your data:
          </p>
          <div className="grid sm:grid-cols-2 gap-3 mt-3">
            {[
              { title: "End-to-End Encryption", desc: "All data in transit is secured via HTTPS/TLS." },
              { title: "Hashed Passwords", desc: "Passwords are hashed using bcrypt — never stored in plaintext." },
              { title: "JWT Authentication", desc: "Short-lived access tokens with secure refresh mechanisms." },
              { title: "Blockchain Records", desc: "Donation history is immutably recorded on a private blockchain." },
            ].map(({ title, desc }) => (
              <div key={title} className="bg-slate-50 rounded-xl p-4 border border-slate-100">
                <p className="font-bold text-slate-700 text-xs uppercase tracking-wide mb-1">{title}</p>
                <p className="text-slate-500 text-xs">{desc}</p>
              </div>
            ))}
          </div>
        </Section>

        <Section icon={RiUserLine} title="Data Sharing">
          <p>We <strong>never sell</strong> your personal data. We share information only in limited cases:</p>
          <ul className="list-none space-y-2 mt-2">
            {[
              "With hospitals: only the information needed to process your donation request (blood type, contact info when matched).",
              "With Cloudinary: for secure medical document storage.",
              "With legal authorities: only when required by applicable Egyptian or international law.",
            ].map((item, i) => (
              <li key={i} className="flex items-start gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-[#db322f] mt-2 flex-shrink-0" />
                {item}
              </li>
            ))}
          </ul>
        </Section>

        <Section icon={RiDeleteBinLine} title="Your Rights" accent="#8a30b0">
          <p>You have full control over your data on MedBridge:</p>
          <div className="grid sm:grid-cols-2 gap-3 mt-3">
            {[
              { title: "Access", desc: "View all personal and medical data stored in your profile." },
              { title: "Update", desc: "Edit your profile and medical record at any time." },
              { title: "Delete Reports", desc: "Remove uploaded medical documents from your account." },
              { title: "Account Deletion", desc: "Contact support to request full account removal." },
            ].map(({ title, desc }) => (
              <div key={title} className="bg-purple-50 rounded-xl p-4 border border-purple-100">
                <p className="font-bold text-[#8a30b0] text-xs uppercase tracking-wide mb-1">{title}</p>
                <p className="text-slate-500 text-xs">{desc}</p>
              </div>
            ))}
          </div>
        </Section>

        <Section icon={RiMailLine} title="Contact Us">
          <p>
            If you have any questions or concerns about this Privacy Policy or how your data is handled,
            please contact our Data Protection team:
          </p>
          <div className="bg-slate-50 rounded-xl p-4 border border-slate-100 mt-3 flex flex-col sm:flex-row gap-4">
            <div>
              <p className="text-xs font-bold text-slate-500 uppercase tracking-wide mb-1">Email</p>
              <p className="font-semibold text-[#db322f]">privacy@medbridge.eg</p>
            </div>
            <div>
              <p className="text-xs font-bold text-slate-500 uppercase tracking-wide mb-1">Address</p>
              <p className="font-semibold text-slate-700">MedBridge Technologies, Cairo, Egypt</p>
            </div>
          </div>
        </Section>

        <div className="text-center py-8">
          <p className="text-slate-400 text-sm mb-4">
            By using MedBridge, you agree to this Privacy Policy. We may update it periodically —
            we will notify you of significant changes via email.
          </p>
          <Link
            to="/"
            className="inline-flex items-center gap-2 bg-[#db322f] text-white font-bold px-6 py-3 rounded-xl hover:bg-[#b7131a] transition-colors"
          >
            <RiArrowLeftLine size={16} /> Return to MedBridge
          </Link>
        </div>
      </div>
    </div>
  );
};

export default PrivacyPolicyPage;
