import { useState } from "react";
import { Link } from "react-router-dom";
import {
  RiDropLine,
  RiHospitalLine,
  RiHeartPulseLine,
  RiUserAddLine,
  RiFileList3Line,
  RiTimeLine,
  RiRefreshLine,
  RiMapPinLine,
  RiArrowRightLine,
  RiCloseLine,
  RiMicroscopeLine,
  RiTestTubeLine,
  RiAlertLine,
  RiPhoneLine,
  RiChatHeartFill,
} from "react-icons/ri";
import { MdBloodtype } from "react-icons/md";
import UrgentBanner from "../../components/shared/UrgentBanner.jsx";
const BLOOD_COMPAT = {
  "O-": ["O-", "O+", "A-", "A+", "B-", "B+", "AB-", "AB+"],
  "O+": ["O+", "A+", "B+", "AB+"],
  "A-": ["A-", "A+", "AB-", "AB+"],
  "A+": ["A+", "AB+"],
  "B-": ["B-", "B+", "AB-", "AB+"],
  "B+": ["B+", "AB+"],
  "AB-": ["AB-", "AB+"],
  "AB+": ["AB+"],
};
const BLOOD_TYPES = ["O-", "O+", "A-", "A+", "B-", "B+", "AB-", "AB+"];

const BLOOD_DETAILS = [
  {
    heading: "What is Whole Blood Donation?",
    body: "You donate ~450ml of blood which is separated into red cells, platelets, and plasma — each used to treat different patients. One donation can save up to 3 lives.",
  },
  {
    heading: "Who Can Donate?",
    body: "Age 18–65 · Weight ≥50kg · Hemoglobin ≥13.0 g/dL (male) or ≥12.5 g/dL (female) · Good general health. Blood pressure, pulse, and temperature are checked on the day.",
  },
  {
    heading: "How Often?",
    body: "You must wait at least 56 days (8 weeks) between donations. MedBridge tracks your last donation date automatically and notifies you when you are eligible again.",
  },
  {
    heading: "What Happens on Donation Day?",
    body: "1. Registration & ID check\n2. Mini health screening (BP, pulse, hemoglobin)\n3. Donation takes 8–10 minutes\n4. Rest & refreshments for 15 minutes\n5. Your donation is processed within 24 hours.",
  },
  {
    heading: "Benefits",
    body: "Free health screening every visit · Reduced risk of heart disease · MedBridge notifies you when your donation reaches a patient.",
  },
];

const PLASMA_DETAILS = [
  {
    heading: "What is Plasma?",
    body: "Plasma is the pale yellow liquid part of blood — it carries proteins, hormones, and nutrients. It makes up ~55% of blood volume and is critical for treating burn victims, trauma patients, and people with rare immune disorders.",
  },
  {
    heading: "Who Can Donate?",
    body: "Age ≥18 (no upper limit) · Weight ≥50kg · Protein level ≥6.0 g/dL. Unlike whole blood, Rh factor (+ or –) is not relevant for plasma — only your ABO group matters.",
  },
  {
    heading: "How Often?",
    body: "Plasma regenerates within 24–48 hours. You can donate every 7 days, up to 24 times per year. MedBridge tracks your annual count and resets it every January 1st automatically.",
  },
  {
    heading: "How Much is Collected?",
    body: "Volume depends on your weight:\n• 50–59 kg → 625 ml\n• 60–69 kg → 750 ml\n• 70 kg+ → 800 ml\n\nA machine separates plasma and returns your red cells — the process takes 45–60 minutes.",
  },
  {
    heading: "Plasma Compatibility (ABO only)",
    body: "AB is the universal plasma donor — can be given to any patient. O plasma can only go to O recipients. Rh factor does NOT matter for plasma transfusions.",
  },
];

const WHY_DONATE = [
  {
    Icon: RiHeartPulseLine,
    color: "text-[#b7131a]",
    bg: "bg-red-50",
    title: "Save or Receive — You Choose",
    desc: "Register once and use MedBridge to donate blood or plasma, or to request blood for yourself or a loved one in need.",
  },
  {
    Icon: RiHospitalLine,
    color: "text-[#0060a8]",
    bg: "bg-blue-50",
    title: "Hospitals Need You Daily",
    desc: "Egypt needs 1.5M+ blood units annually. Without regular donors, surgeries get delayed and emergencies go untreated.",
  },
  {
    Icon: RiMicroscopeLine,
    color: "text-[#0060a8]",
    bg: "bg-blue-50",
    title: "Free Health Screening",
    desc: "Every donation includes a free check of blood pressure, hemoglobin, pulse, and temperature.",
  },
  {
    Icon: RiTimeLine,
    color: "text-[#b7131a]",
    bg: "bg-red-50",
    title: "Fast Matching for Patients",
    desc: "Patients or families can submit a blood request and get matched with compatible nearby donors within minutes.",
  },
  {
    Icon: RiChatHeartFill,
    color: "text-[#8a30b0]",
    bg: "bg-purple-50",
    title: "AI Clinical Assistant",
    desc: "Got a medical question? Upload X-rays, blood reports, or describe your symptoms to our built-in medical AI chatbot for instant analysis.",
  },
  {
    Icon: RiRefreshLine,
    color: "text-[#8a30b0]",
    bg: "bg-purple-50",
    title: "Your Body Replenishes It",
    desc: "Plasma is replaced within 48 hours. Red blood cells are fully replenished within 4–6 weeks. Donating is completely safe.",
  },
  {
    Icon: RiMapPinLine,
    color: "text-[#b7131a]",
    bg: "bg-red-50",
    title: "Location-Based Matching",
    desc: "MedBridge uses your location to match donors with the nearest hospital or patient that needs their blood type.",
  },
];

const Modal = ({ info, color, onClose }) => (
  <div
    className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 px-4"
    onClick={onClose}
  >
    <div
      className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto"
      onClick={(e) => e.stopPropagation()}
    >
      <div
        className="p-6 rounded-t-2xl flex items-center justify-between"
        style={{ backgroundColor: color }}
      >
        <h2 className="text-white font-black text-xl">{info.title}</h2>
        <button
          onClick={onClose}
          className="text-white/80 hover:text-white p-1 rounded-lg transition"
        >
          <RiCloseLine size={22} />
        </button>
      </div>
      <div className="p-6 space-y-5">
        <div className="flex flex-wrap gap-2">
          {info.tags.map((t) => (
            <span
              key={t}
              className="text-xs font-semibold px-3 py-1 rounded-full"
              style={{ backgroundColor: `${color}18`, color }}
            >
              {t}
            </span>
          ))}
        </div>
        {info.details.map(({ heading, body }) => (
          <div key={heading}>
            <h3 className="font-bold mb-1.5 text-sm" style={{ color }}>
              {heading}
            </h3>
            <p className="text-[#5b403d] text-sm leading-relaxed whitespace-pre-line">
              {body}
            </p>
          </div>
        ))}
        <div className="pt-4 border-t border-slate-100">
          <Link
            to="/register"
            onClick={onClose}
            className="flex items-center justify-center gap-2 w-full text-center text-white font-bold py-3 rounded-xl hover:opacity-90 transition"
            style={{ backgroundColor: color }}
          >
            Register & Check My Eligibility <RiArrowRightLine size={16} />
          </Link>
        </div>
      </div>
    </div>
  </div>
);

const LandingPage = () => {
  const [compatTab, setCompatTab] = useState("blood");
  const [modal, setModal] = useState(null);

  const bloodModal = {
    title: "Whole Blood Donation",
    tags: ["Age 18–65", "Weight ≥50kg", "Every 56 days", "~10 min"],
    details: BLOOD_DETAILS,
  };
  const plasmaModal = {
    title: "Plasma Donation",
    tags: [
      "Age ≥18",
      "Weight ≥50kg",
      "Every 7 days",
      "Up to 800ml",
      "Max 24/year",
    ],
    details: PLASMA_DETAILS,
  };

  return (
    <div className="min-h-screen font-sans bg-[#f8f9fa] overflow-x-hidden">
      {modal === "blood" && (
        <Modal
          info={bloodModal}
          color="#b7131a"
          onClose={() => setModal(null)}
        />
      )}
      {modal === "plasma" && (
        <Modal
          info={plasmaModal}
          color="#8a30b0"
          onClose={() => setModal(null)}
        />
      )}

      <main>
        {/* Hero */}
        <section className="relative min-h-screen bg-[#1a1a2e] flex items-center overflow-hidden">
          {/* Background layers */}
          <div className="absolute inset-0">
            <div className="absolute bottom-0 left-0 w-[600px] h-[600px] bg-[#b7131a]/15 rounded-full blur-[120px] -translate-x-1/3 translate-y-1/3" />
            <div className="absolute top-0 right-0 w-[400px] h-[400px] bg-[#0060a8]/10 rounded-full blur-[100px] translate-x-1/4 -translate-y-1/4" />
            {/* Subtle grid */}
            <div
              className="absolute inset-0 opacity-[0.03]"
              style={{
                backgroundImage:
                  "linear-gradient(#fff 1px, transparent 1px), linear-gradient(90deg, #fff 1px, transparent 1px)",
                backgroundSize: "60px 60px",
              }}
            />
          </div>

          <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 w-full py-16 sm:py-24">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 sm:gap-16 items-center">
              {/* Left — content */}
              <div>
                {/* Emergency badge */}
                <div className="inline-flex items-center gap-2 bg-[#b7131a]/20 border border-[#b7131a]/30 text-[#ff6b6b] px-4 py-2 rounded-full text-[10px] sm:text-xs font-black mb-8 uppercase tracking-widest">
                  <RiAlertLine size={14} className="animate-pulse" />
                  Emergency Cases Supported 24/7
                </div>

                <h1 className="font-black text-4xl sm:text-6xl md:text-7xl leading-[1.05] tracking-tighter mb-6 text-white">
                  Every Drop
                  <br />
                  <span className="text-[#db322f]">Saves a Life.</span>
                </h1>

                <p className="text-white/70 text-base sm:text-lg max-w-lg mb-8 leading-relaxed">
                  MedBridge connects blood and plasma donors{" "}
                  <span className="text-white font-semibold">
                    and patients in need
                  </span>{" "}
                  with hospitals across Egypt — we handle it all with precision.
                </p>

                {/* Urgent feature pills */}
                <div className="flex flex-wrap gap-3 mb-10">
                  {[
                    {
                      icon: RiAlertLine,
                      label: "Urgent Requests",
                      color: "border-[#b7131a]/40 text-[#ff6b6b]",
                    },
                    {
                      icon: RiMapPinLine,
                      label: "Find Nearby Blood",
                      color: "border-[#0060a8]/40 text-[#7ab8ff]",
                    },
                    {
                      icon: RiPhoneLine,
                      label: "Push Notifications",
                      color: "border-white/20 text-white/60",
                    },
                    {
                      icon: RiChatHeartFill,
                      label: "AI Medical Assistant",
                      color: "border-purple-500/40 text-[#c084fc]",
                    },
                  ].map(({ icon: Icon, label, color }) => (
                    <div
                      key={label}
                      className={`flex items-center gap-2 border rounded-full px-3 py-1.5 text-xs font-semibold ${color}`}
                    >
                      <Icon size={13} />
                      {label}
                    </div>
                  ))}
                </div>

                <div className="flex flex-wrap gap-4">
                  <Link
                    to="/register"
                    className="bg-gradient-to-r from-[#b7131a] to-[#db322f] text-white px-8 py-4 rounded-xl font-extrabold text-base hover:shadow-xl hover:shadow-red-900/30 hover:scale-105 transition-all"
                  >
                    Get Started
                  </Link>
                </div>

                {/* Trust line */}
                <p className="text-white/30 text-xs mt-8 font-medium">
                  Trusted by 85+ hospitals across Egypt · For donors and
                  patients alike
                </p>
              </div>

              {/* Right — removed per request */}
              <div className="hidden lg:flex flex-col gap-6 items-center justify-center">
                <div className="relative w-64 h-64">
                  <div className="absolute inset-0 bg-[#b7131a]/10 rounded-full blur-3xl" />
                  <div className="relative w-full h-full rounded-full border border-[#b7131a]/20 bg-[#b7131a]/5 flex items-center justify-center">
                    <div className="w-40 h-40 rounded-full border border-[#b7131a]/30 bg-[#b7131a]/10 flex items-center justify-center">
                      <div className="w-20 h-20 rounded-full bg-[#b7131a] flex items-center justify-center shadow-2xl shadow-red-900/40">
                        <MdBloodtype size={40} className="text-white" />
                      </div>
                    </div>
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-3 w-full">
                  {[
                    {
                      value: "12.5k+",
                      label: "Donors",
                      color: "text-[#db322f]",
                    },
                    {
                      value: "85",
                      label: "Hospitals",
                      color: "text-[#7ab8ff]",
                    },
                    {
                      value: "45k+",
                      label: "Donations",
                      color: "text-[#c084fc]",
                    },
                  ].map(({ value, label, color }) => (
                    <div
                      key={label}
                      className="bg-white/5 border border-white/10 rounded-xl p-4 text-center"
                    >
                      <div className={`font-black text-xl ${color}`}>
                        {value}
                      </div>
                      <div className="text-white/40 text-xs font-semibold mt-1 uppercase tracking-wider">
                        {label}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Stats */}
        <section className="bg-white py-10 shadow-sm border-b border-slate-100">
          <div className="max-w-7xl mx-auto px-6">
            {/* Urgent requests banner */}
            <div className="mb-8">
              <UrgentBanner />
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {[
              {
                value: "12.5k+",
                label: "Registered Users",
                color: "text-[#b7131a]",
              },
              {
                value: "85",
                label: "Partner Hospitals",
                color: "text-[#0060a8]",
              },
              {
                value: "45k+",
                label: "Donations Completed",
                color: "text-[#b7131a]",
              },
              {
                value: "24/yr",
                label: "Max Plasma Donations",
                color: "text-[#8a30b0]",
              },
            ].map(({ value, label, color }) => (
              <div
                key={label}
                className="text-center md:border-r border-slate-100 last:border-0"
              >
                <div className={`font-extrabold text-4xl ${color} mb-1`}>
                  {value}
                </div>
                <div className="text-[#5b403d] font-semibold tracking-wider text-xs uppercase">
                  {label}
                </div>
              </div>
            ))}
          </div>
          </div>
        </section>

        {/* Life Pillars — expandable */}
        <section className="py-24 bg-[#f8f9fa] px-6">
          <div className="max-w-7xl mx-auto">
            <div className="mb-16 ml-[5.5%]">
              <h2 className="font-bold text-4xl mb-4 text-[#191c1d]">
                The Life Pillars
              </h2>
              <p className="text-[#5b403d] max-w-md">
                Two ways to save a life — each with its own process,
                eligibility, and impact. Click Learn More to understand
                everything before you register.
              </p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
              {/* Blood */}
              <div className="group relative overflow-hidden rounded-xl bg-white p-8 transition-all hover:-translate-y-2 hover:shadow-2xl border border-transparent hover:border-[#b7131a]/10">
                <div className="mb-6 inline-flex items-center justify-center w-16 h-16 rounded-full bg-[#b7131a]/10">
                  <RiDropLine size={28} className="text-[#b7131a]" />
                </div>
                <h3 className="font-bold text-2xl mb-3">
                  Whole Blood Donation
                </h3>
                <p className="text-[#5b403d] mb-6 leading-relaxed">
                  The most common type of donation. You give ~450ml of whole
                  blood which is separated into components that can help up to 3
                  different patients — surgery, trauma, and cancer care.
                </p>
                <div className="flex flex-wrap gap-2 mb-6">
                  {["Age 18–65", "Weight ≥50kg", "Every 56 days"].map((f) => (
                    <span
                      key={f}
                      className="bg-[#b7131a]/10 text-[#b7131a] text-xs font-semibold px-3 py-1 rounded-full"
                    >
                      {f}
                    </span>
                  ))}
                </div>
                <button
                  onClick={() => setModal("blood")}
                  className="flex items-center gap-2 text-[#b7131a] font-bold tracking-tight hover:underline"
                >
                  LEARN MORE <RiArrowRightLine size={16} />
                </button>
              </div>
              {/* Plasma */}
              <div className="group relative overflow-hidden rounded-xl bg-white p-8 transition-all hover:-translate-y-2 hover:shadow-2xl border border-transparent hover:border-[#8a30b0]/10">
                <div className="mb-6 inline-flex items-center justify-center w-16 h-16 rounded-full bg-[#8a30b0]/10">
                  <RiTestTubeLine size={28} className="text-[#8a30b0]" />
                </div>
                <h3 className="font-bold text-2xl mb-3">Plasma Donation</h3>
                <p className="text-[#5b403d] mb-6 leading-relaxed">
                  Plasma is the liquid part of blood used to treat burns, shock,
                  and immune disorders. It regenerates fast — you can donate
                  every 7 days, up to 24 times per year.
                </p>
                <div className="flex flex-wrap gap-2 mb-6">
                  {[
                    "Age ≥18",
                    "Weight ≥50kg",
                    "Every 7 days",
                    "Up to 800ml",
                  ].map((f) => (
                    <span
                      key={f}
                      className="bg-[#8a30b0]/10 text-[#8a30b0] text-xs font-semibold px-3 py-1 rounded-full"
                    >
                      {f}
                    </span>
                  ))}
                </div>
                <button
                  onClick={() => setModal("plasma")}
                  className="flex items-center gap-2 text-[#8a30b0] font-bold tracking-tight hover:underline"
                >
                  LEARN MORE <RiArrowRightLine size={16} />
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* How It Works */}
        <section id="how" className="py-24 bg-[#f3f4f5] overflow-hidden">
          <div className="max-w-7xl mx-auto px-6">
            <h2 className="font-bold text-4xl mb-20 text-center">
              The Journey to Saving a Life
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-12 relative">
              <div className="hidden lg:block absolute top-12 left-0 w-full h-0.5 bg-slate-200 z-0" />
              {[
                {
                  Icon: RiUserAddLine,
                  title: "Register",
                  desc: "Create your profile and verify your email in minutes.",
                },
                {
                  Icon: RiFileList3Line,
                  title: "Medical Record",
                  desc: "Enter your health data — eligibility is calculated automatically.",
                },
                {
                  Icon: RiDropLine,
                  title: "Donate or Request",
                  desc: "Submit a blood or plasma donation offer, or request for a patient.",
                },
                {
                  Icon: RiHospitalLine,
                  title: "Hospital Matches You",
                  desc: "A verified hospital reviews, approves, and schedules your appointment.",
                },
              ].map(({ Icon, title, desc }, i) => (
                <div key={title} className="relative z-10 text-center">
                  <div className="w-24 h-24 bg-white rounded-full flex items-center justify-center mx-auto mb-6 shadow-md border-4 border-[#f3f4f5] hover:border-[#b7131a] transition-colors">
                    <Icon size={32} className="text-[#b7131a]" />
                  </div>
                  <div className="absolute top-0 left-4 w-6 h-6 bg-slate-200 rounded-full flex items-center justify-center text-xs font-black text-slate-400">
                    {i + 1}
                  </div>
                  <h4 className="font-bold mb-2">{title}</h4>
                  <p className="text-sm text-[#5b403d]">{desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Why Use MedBridge */}
        <section className="py-24 bg-white px-6">
          <div className="max-w-7xl mx-auto">
            <div className="text-center mb-16">
              <h2 className="font-bold text-4xl mb-4 text-[#191c1d]">
                For Donors and Patients Alike
              </h2>
              <p className="text-[#5b403d] max-w-xl mx-auto">
                Whether you want to give blood or need it — MedBridge is built
                for both sides of the equation.
              </p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {WHY_DONATE.map(({ Icon, color, bg, title, desc }) => (
                <div
                  key={title}
                  className="flex gap-4 p-6 bg-[#f8f9fa] rounded-xl hover:shadow-md transition-all"
                >
                  <div
                    className={`w-12 h-12 ${bg} rounded-xl flex items-center justify-center flex-shrink-0`}
                  >
                    <Icon size={22} className={color} />
                  </div>
                  <div>
                    <h4 className="font-bold text-[#191c1d] mb-1">{title}</h4>
                    <p className="text-sm text-[#5b403d] leading-relaxed">
                      {desc}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Compatibility */}
        <section className="py-24 bg-[#f8f9fa] px-6">
          <div className="max-w-7xl mx-auto">
            <div className="text-center mb-12">
              <h2 className="font-bold text-4xl mb-4">Compatibility Matrix</h2>
              <p className="text-[#5b403d]">
                Know who you can donate to and receive from before you register.
              </p>
            </div>
            <div className="flex justify-center gap-3 mb-8">
              {[
                ["blood", "Blood"],
                ["plasma", "Plasma"],
              ].map(([tab, label]) => (
                <button
                  key={tab}
                  onClick={() => setCompatTab(tab)}
                  className={`px-6 py-2 rounded-full font-semibold text-sm transition ${compatTab === tab ? (tab === "blood" ? "bg-[#b7131a] text-white" : "bg-[#8a30b0] text-white") : "bg-white text-slate-600 hover:bg-slate-100 shadow-sm"}`}
                >
                  {label}
                </button>
              ))}
            </div>
            {compatTab === "blood" ? (
              <div className="bg-white rounded-xl shadow-sm p-6 overflow-x-auto">
                <p className="text-xs text-[#5b403d] mb-4 text-center">
                  ✔ = Compatible &nbsp;|&nbsp; – = Not compatible &nbsp;|&nbsp;
                  Rows = Donor, Columns = Recipient
                </p>
                <table className="w-full text-center border-collapse text-sm">
                  <thead>
                    <tr className="border-b border-slate-100">
                      <th className="p-3 bg-slate-50 font-bold text-xs uppercase text-slate-400">
                        Donor ↓
                      </th>
                      {BLOOD_TYPES.map((t) => (
                        <th
                          key={t}
                          className="p-3 bg-[#b7131a] text-white font-bold text-xs"
                        >
                          {t}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="font-bold">
                    {BLOOD_TYPES.map((donor) => (
                      <tr
                        key={donor}
                        className="border-b border-slate-50 hover:bg-slate-50"
                      >
                        <td className="p-3 bg-slate-50 text-slate-600 font-bold">
                          {donor}
                        </td>
                        {BLOOD_TYPES.map((recipient) => {
                          const compat =
                            BLOOD_COMPAT[donor]?.includes(recipient);
                          return (
                            <td
                              key={recipient}
                              className={`p-3 ${compat ? "text-[#b7131a]" : "text-slate-200"}`}
                            >
                              {compat ? "✔" : "–"}
                            </td>
                          );
                        })}
                      </tr>
                    ))}
                  </tbody>
                </table>
                <p className="text-xs text-[#5b403d] mt-4 text-center">
                  O– is the universal blood donor · AB+ is the universal
                  recipient
                </p>
              </div>
            ) : (
              <div className="bg-white rounded-xl shadow-sm p-6 overflow-x-auto max-w-xl mx-auto">
                <p className="text-xs text-[#5b403d] mb-4 text-center">
                  Plasma compatibility uses ABO group only — Rh factor (+ / –)
                  is irrelevant
                </p>
                <table className="w-full text-center border-collapse text-sm">
                  <thead>
                    <tr className="border-b border-slate-100">
                      <th className="p-3 bg-slate-50 text-xs font-bold text-slate-400 uppercase">
                        Donor ↓
                      </th>
                      {["AB", "A", "B", "O"].map((t) => (
                        <th
                          key={t}
                          className="p-3 bg-[#8a30b0] text-white font-bold"
                        >
                          {t}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="font-bold">
                    {[
                      ["AB", ["AB", "A", "B", "O"]],
                      ["A", ["A", "O"]],
                      ["B", ["B", "O"]],
                      ["O", ["O"]],
                    ].map(([donor, recipients]) => (
                      <tr
                        key={donor}
                        className="border-b border-slate-50 hover:bg-slate-50"
                      >
                        <td className="p-3 bg-slate-50 font-bold">{donor}</td>
                        {["AB", "A", "B", "O"].map((r) => (
                          <td
                            key={r}
                            className={`p-3 ${recipients.includes(r) ? "text-[#8a30b0]" : "text-slate-200"}`}
                          >
                            {recipients.includes(r) ? "✔" : "–"}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
                <p className="text-xs text-[#5b403d] mt-4 text-center">
                  AB is the universal plasma donor · O is the universal plasma
                  recipient
                </p>
              </div>
            )}
          </div>
        </section>

        {/* Testimonials */}
        <section className="py-24 bg-[#f3f4f5]">
          <div className="max-w-7xl mx-auto px-6">
            <h2 className="font-bold text-4xl mb-16 text-center">
              Voices of the Pulse
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {[
                {
                  blood: "A+",
                  quote:
                    "MedBridge matched me with a hospital 3km away within minutes of my donation request. The whole process was seamless and I knew exactly where my blood went.",
                  name: "Ahmed Mansour",
                  role: "Blood Donor · 15 donations",
                  color: "bg-[#b7131a]",
                },
                {
                  blood: "O-",
                  quote:
                    "My father needed blood urgently after surgery. I submitted a receive request and within 20 minutes a compatible donor was confirmed. MedBridge literally saved his life.",
                  name: "Sara Khalil",
                  role: "Patient Family Member",
                  color: "bg-[#b7131a]",
                },
                {
                  blood: "AB",
                  quote:
                    "The plasma donation process was explained clearly before I even registered. The eligibility check told me exactly how much I could donate based on my weight. Very professional.",
                  name: "Omar Zayed",
                  role: "Plasma Donor · 18 donations",
                  color: "bg-[#8a30b0]",
                },
              ].map(({ blood, quote, name, role, color }) => (
                <div
                  key={name}
                  className="bg-white p-8 rounded-xl shadow-sm relative"
                >
                  <div
                    className={`absolute -top-6 left-8 w-12 h-12 ${color} rounded-full flex items-center justify-center text-white font-bold text-lg shadow-lg`}
                  >
                    {blood}
                  </div>
                  <p className="text-[#5b403d] italic mb-8 mt-4 leading-relaxed">
                    &quot;{quote}&quot;
                  </p>
                  <div className="flex items-center space-x-4">
                    <div className="w-12 h-12 rounded-full bg-slate-100 flex items-center justify-center text-slate-500 font-bold text-lg">
                      {name[0]}
                    </div>
                    <div>
                      <h4 className="font-bold text-sm">{name}</h4>
                      <p className="text-xs text-[#5b403d]">{role}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* CTA */}
        <section className="py-20 px-6">
          <div className="max-w-7xl mx-auto bg-gradient-to-r from-[#b7131a] to-[#db322f] rounded-3xl p-12 md:p-20 text-center text-white relative overflow-hidden">
            <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full blur-3xl -mr-32 -mt-32" />
            <div className="relative z-10">
              <h2 className="font-extrabold text-4xl md:text-5xl mb-6">
                Ready to Get Started?
              </h2>
              <p className="text-xl text-white/90 mb-12 max-w-2xl mx-auto">
                Join thousands of Egyptians — whether you want to donate blood,
                donate plasma, or find blood for someone in need.
              </p>
              <div className="flex flex-wrap justify-center gap-6">
                <Link
                  to="/register"
                  className="bg-white text-[#b7131a] px-10 py-5 rounded-xl font-extrabold text-lg hover:shadow-xl hover:scale-105 transition-all"
                >
                  Join MedBridge
                </Link>
                <Link
                  to="/register/hospital"
                  className="bg-transparent border-2 border-white text-white px-10 py-5 rounded-xl font-extrabold text-lg hover:bg-white/10 transition-all"
                >
                  Register Hospital
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="bg-[#1a1a2e] text-white pt-20 pb-10 border-t border-white/5">
        <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 mb-20">
          <div>
            <div className="text-2xl font-extrabold text-[#db322f] mb-4">
              MedBridge
            </div>
            <p className="text-white/50 leading-relaxed text-sm">
              Redefining blood and plasma donation through technology and
              community.
            </p>
          </div>
          {[
            {
              title: "Platform",
              links: [
                ["How it Works", "/how-it-works"],
                ["About Us", "/about"],
                ["Privacy Policy", "/privacy-policy"],
              ],
            },
            {
              title: "Donors",
              links: [
                ["Register", "/register"],
                ["Eligibility Info", "/eligibility-info"],
                ["Compatibility", "/compatibility-info"],
              ],
            },
            {
              title: "Hospitals",
              links: [
                ["Join Network", "/register/hospital"],
                ["Support", "/support"],
              ],
            },
          ].map(({ title, links }) => (
            <div key={title}>
              <h4 className="font-bold text-lg mb-6">{title}</h4>
              <ul className="space-y-3 text-white/50 font-medium text-sm">
                {links.map(([label, href]) => (
                  <li key={label}>
                    <Link
                      to={href}
                      className="hover:text-white transition-colors"
                    >
                      {label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="max-w-7xl mx-auto px-6 pt-8 border-t border-white/5 flex flex-col md:flex-row justify-between items-center text-white/30 text-sm">
          <p>© 2025 MedBridge. All rights reserved.</p>
          <p className="mt-2 md:mt-0">Made in Egypt</p>
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;
