import { Link } from "react-router-dom";
import {
  RiShieldCheckLine,
  RiMapPinLine,
  RiHeartPulseLine,
  RiGroupLine,
  RiAlertLine,
  RiArrowRightLine,
} from "react-icons/ri";
import { MdBloodtype } from "react-icons/md";
const STATS = [
  {
    value: "1.5M+",
    label: "Blood units needed annually in Egypt",
    color: "text-[#b7131a]",
    bg: "bg-red-50",
    border: "border-red-100",
  },
  {
    value: "40%",
    label: "Of urgent requests go unmatched without a platform",
    color: "text-orange-600",
    bg: "bg-orange-50",
    border: "border-orange-100",
  },
  {
    value: "56 days",
    label: "Minimum wait between donations — tracked automatically",
    color: "text-[#0060a8]",
    bg: "bg-blue-50",
    border: "border-blue-100",
  },
];

const FEATURES = [
  {
    icon: RiShieldCheckLine,
    title: "Blockchain Verified",
    desc: "Every donation recorded on an immutable ledger — full transparency from donor to patient.",
    color: "text-[#8a30b0]",
    bg: "bg-purple-100",
  },
  {
    icon: RiMapPinLine,
    title: "Smart Geo Matching",
    desc: "Geo-based donor matching within 30km radius for fast, local connections.",
    color: "text-[#0060a8]",
    bg: "bg-blue-100",
  },
  {
    icon: MdBloodtype,
    title: "Dual Donation",
    desc: "Both blood AND plasma donation supported with separate eligibility engines.",
    color: "text-[#b7131a]",
    bg: "bg-red-100",
  },
  {
    icon: RiAlertLine,
    title: "Emergency Alerts",
    desc: "Urgent cases trigger instant push notifications to nearby eligible donors.",
    color: "text-orange-600",
    bg: "bg-orange-100",
  },
];

const VALUES = [
  {
    icon: RiShieldCheckLine,
    title: "Transparency",
    desc: "Every donation is traceable. No hidden processes, no guesswork — just verified results.",
    color: "text-[#8a30b0]",
  },
  {
    icon: RiHeartPulseLine,
    title: "Safety",
    desc: "Medical eligibility is calculated server-side using clinical standards. No shortcuts, ever.",
    color: "text-[#b7131a]",
  },
  {
    icon: RiGroupLine,
    title: "Community",
    desc: "Built for Egyptians, by Egyptians. Every feature is designed around real local needs.",
    color: "text-[#0060a8]",
  },
];

const AboutPage = () => {
  return (
    <div className="min-h-screen font-sans bg-[#f8f9fa] overflow-x-hidden">
      {/* Hero — dark */}
      <section className="relative bg-[#1a1a2e] overflow-hidden">
        <div className="absolute inset-0">
          <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-[#b7131a]/15 rounded-full blur-[120px] -translate-x-1/3 translate-y-1/3" />
          <div className="absolute top-0 right-0 w-[300px] h-[300px] bg-[#8a30b0]/10 rounded-full blur-[100px] translate-x-1/4 -translate-y-1/4" />
          <div
            className="absolute inset-0 opacity-[0.03]"
            style={{
              backgroundImage:
                "linear-gradient(#fff 1px, transparent 1px), linear-gradient(90deg, #fff 1px, transparent 1px)",
              backgroundSize: "60px 60px",
            }}
          />
        </div>
        <div className="relative z-10 max-w-7xl mx-auto px-6 py-24 grid md:grid-cols-2 gap-12 items-center">
          <div>
            <span className="inline-block bg-[#b7131a]/20 border border-[#b7131a]/30 text-[#ff6b6b] text-xs font-bold px-4 py-1.5 rounded-full mb-6 uppercase tracking-wider">
              Our Story
            </span>
            <h1 className="text-5xl md:text-6xl font-black text-white leading-tight tracking-tighter mb-6">
              Built to Save
              <br />
              <span className="text-[#db322f]">Lives in Egypt.</span>
            </h1>
            <p className="text-white/60 text-lg leading-relaxed max-w-lg">
              MedBridge was born from a simple truth — Egypt has millions of
              willing donors and thousands of hospitals in need, but no reliable
              bridge between them. We built that bridge.
            </p>
          </div>
          <div className="flex flex-col gap-4">
            {[
              {
                label: "Mission",
                text: "Make blood and plasma donation accessible, transparent, and efficient for every Egyptian.",
                border: "border-[#b7131a]",
              },
              {
                label: "Vision",
                text: "A future where no Egyptian patient waits more than 24 hours for the blood they need.",
                border: "border-[#0060a8]",
              },
            ].map(({ label, text, border }) => (
              <div
                key={label}
                className={`bg-white/5 border-l-4 ${border} rounded-r-2xl p-6`}
              >
                <p className="text-white/40 text-xs font-black uppercase tracking-widest mb-2">
                  {label}
                </p>
                <p className="text-white font-semibold leading-relaxed">
                  {text}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Problem stats */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-14">
            <h2 className="text-4xl font-black text-[#191c1d] mb-3">
              The Problem We Solve
            </h2>
            <p className="text-[#5b403d] max-w-xl mx-auto">
              Egypt&apos;s blood donation system has a critical gap. MedBridge
              closes it.
            </p>
          </div>
          <div className="grid md:grid-cols-3 gap-6">
            {STATS.map(({ value, label, color, bg, border }) => (
              <div
                key={value}
                className={`${bg} border ${border} rounded-2xl p-8 text-center relative overflow-hidden`}
              >
                <div className="absolute top-0 right-0 w-24 h-24 bg-white/60 rounded-full -translate-y-1/2 translate-x-1/2" />
                <p className={`text-5xl font-black mb-3 ${color}`}>{value}</p>
                <p className="text-slate-600 text-sm leading-relaxed font-medium">
                  {label}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* What makes us different */}
      <section className="py-20 bg-[#f8f9fa]">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid md:grid-cols-2 gap-16 items-center mb-16">
            <div>
              <span className="text-[#b7131a] text-xs font-black uppercase tracking-widest mb-3 block">
                Platform
              </span>
              <h2 className="text-4xl font-black text-[#191c1d] leading-tight">
                What Makes Us
                <br />
                Different
              </h2>
            </div>
            <p className="text-[#5b403d] leading-relaxed text-lg">
              A specialized suite of technologies built for life-critical
              efficiency — not just another health app.
            </p>
          </div>
          <div className="grid md:grid-cols-2 gap-6">
            {FEATURES.map(({ icon: Icon, title, desc, color, bg }) => (
              <div
                key={title}
                className="group flex gap-5 p-6 rounded-2xl bg-white border border-slate-200 hover:border-slate-300 hover:shadow-lg transition-all"
              >
                <div
                  className={`w-14 h-14 ${bg} rounded-2xl flex items-center justify-center flex-shrink-0 group-hover:scale-110 transition-transform`}
                >
                  <Icon size={26} className={color} />
                </div>
                <div>
                  <h4 className="font-black text-[#191c1d] mb-2 text-lg">
                    {title}
                  </h4>
                  <p className="text-[#5b403d] text-sm leading-relaxed">
                    {desc}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Values — dark */}
      <section className="py-20 bg-[#1a1a2e] relative overflow-hidden">
        <div
          className="absolute inset-0 opacity-[0.03]"
          style={{
            backgroundImage:
              "linear-gradient(#fff 1px, transparent 1px), linear-gradient(90deg, #fff 1px, transparent 1px)",
            backgroundSize: "60px 60px",
          }}
        />
        <div className="relative z-10 max-w-7xl mx-auto px-6">
          <div className="text-center mb-14">
            <h2 className="text-4xl font-black text-white mb-3">
              Our Core Values
            </h2>
            <p className="text-white/50 max-w-xl mx-auto">
              The principles that guide every decision we make.
            </p>
          </div>
          <div className="grid md:grid-cols-3 gap-6">
            {VALUES.map(({ icon: Icon, title, desc, color }) => (
              <div
                key={title}
                className="bg-white/5 border border-white/10 rounded-2xl p-8 hover:bg-white/10 transition-all"
              >
                <Icon size={32} className={`${color} mb-5`} />
                <h4 className="text-white font-black text-xl mb-3">{title}</h4>
                <p className="text-white/60 text-sm leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How it works — timeline on light bg */}
      <section className="py-20 bg-[#f8f9fa]">
        <div className="max-w-4xl mx-auto px-6">
          <div className="text-center mb-14">
            <h2 className="text-4xl font-black text-[#191c1d] mb-3">
              How MedBridge Works
            </h2>
            <p className="text-[#5b403d]">
              From registration to saving a life — four simple steps.
            </p>
          </div>
          <div className="space-y-0">
            {[
              {
                step: "01",
                title: "Register & Verify",
                desc: "Create your account, verify your email, and set up your profile in under 5 minutes.",
                color: "bg-[#b7131a]",
              },
              {
                step: "02",
                title: "Complete Medical Record",
                desc: "Enter your health data once. MedBridge automatically calculates your blood and plasma eligibility.",
                color: "bg-[#0060a8]",
              },
              {
                step: "03",
                title: "Donate or Request",
                desc: "Submit a donation offer or request blood for a patient. Urgent cases are broadcast to nearby donors instantly.",
                color: "bg-[#8a30b0]",
              },
              {
                step: "04",
                title: "Hospital Matches & Schedules",
                desc: "A verified hospital reviews your request, approves it, and schedules your appointment — all within the platform.",
                color: "bg-[#b7131a]",
              },
            ].map(({ step, title, desc, color }, i) => (
              <div key={step} className="flex gap-6">
                <div className="flex flex-col items-center">
                  <div
                    className={`w-12 h-12 ${color} rounded-full flex items-center justify-center text-white font-black text-sm flex-shrink-0 shadow-lg`}
                  >
                    {step}
                  </div>
                  {i < 3 && <div className="w-0.5 h-12 bg-slate-200 mt-1" />}
                </div>
                <div className="pb-10">
                  <h4 className="font-black text-[#191c1d] text-lg mb-1">
                    {title}
                  </h4>
                  <p className="text-[#5b403d] text-sm leading-relaxed">
                    {desc}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 bg-gradient-to-br from-[#b7131a] to-[#db322f] relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-white/5 rounded-full -translate-y-1/2 translate-x-1/2 blur-3xl" />
        <div className="relative z-10 max-w-3xl mx-auto px-6 text-center">
          <MdBloodtype size={48} className="text-white/30 mx-auto mb-6" />
          <h2 className="text-4xl md:text-5xl font-black text-white mb-4">
            Ready to Make a Difference?
          </h2>
          <p className="text-red-100 text-lg mb-10 max-w-xl mx-auto">
            Join thousands of Egyptian donors and hospitals already on
            MedBridge.
          </p>
          <div className="flex flex-wrap justify-center gap-4">
            <Link
              to="/register"
              className="bg-white text-[#b7131a] font-black px-8 py-4 rounded-xl hover:shadow-xl hover:scale-105 transition-all flex items-center gap-2"
            >
              Register as Donor <RiArrowRightLine size={18} />
            </Link>
            <Link
              to="/register/hospital"
              className="border-2 border-white text-white font-black px-8 py-4 rounded-xl hover:bg-white/10 transition-all"
            >
              Register Hospital
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-[#1a1a2e] py-8 border-t border-white/5">
        <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row items-center justify-between gap-4">
          <Link to="/" className="flex items-center gap-2">
            <div className="w-7 h-7 bg-white rounded-lg flex items-center justify-center border border-slate-200">
              <MdBloodtype size={16} className="text-[#b7131a]" />
            </div>
            <span className="text-lg font-black text-[#b7131a]">
              Med<span className="text-white">Bridge</span>
            </span>
          </Link>
          <p className="text-slate-500 text-sm">
            © 2025 MedBridge. Made in Egypt.
          </p>
        </div>
      </footer>
    </div>
  );
};

export default AboutPage;
