import { Link } from "react-router-dom";
import {
  RiDropLine,
  RiHeartPulseLine,
  RiArrowLeftLine,
  RiCheckLine,
  RiCloseLine,
  RiScales3Line,
  RiUserHeartLine,
  RiAlertLine,
} from "react-icons/ri";

const BLOOD_CRITERIA = [
  { label: "Age", value: "18 – 65 years old", pass: true },
  { label: "Weight", value: "At least 50 kg", pass: true },
  { label: "Hemoglobin", value: "≥ 12.5 g/dL (female), ≥ 13 g/dL (male)", pass: true },
  { label: "Blood Pressure", value: "Systolic 90–180 mmHg, Diastolic 60–100 mmHg", pass: true },
  { label: "Pulse", value: "60–100 bpm", pass: true },
  { label: "Temperature", value: "36.1°C – 37.5°C", pass: true },
  { label: "Last Donation Interval", value: "At least 56 days since last blood donation", pass: true },
];

const PLASMA_CRITERIA = [
  { label: "Age", value: "18 – 65 years old", pass: true },
  { label: "Weight", value: "At least 50 kg", pass: true },
  { label: "Protein Level", value: "≥ 60 g/L", pass: true },
  { label: "Last Plasma Interval", value: "At least 7 days since last plasma donation", pass: true },
  { label: "Yearly Limit", value: "Maximum 24 plasma donations per year", pass: true },
];

const DISQUALIFIERS = [
  "Currently taking antibiotics or blood thinners",
  "Pregnancy or recent childbirth (within 6 months)",
  "Active infection or fever",
  "Recent major surgery or tattoo/piercing (within 6 months)",
  "History of certain chronic illnesses (HIV, Hepatitis B/C, etc.)",
  "Recent travel to malaria-risk areas",
];

const CriteriaRow = ({ label, value }) => (
  <div className="flex items-center justify-between py-3 border-b border-slate-100 last:border-0">
    <div className="flex items-center gap-3">
      <RiCheckLine size={16} className="text-green-500 flex-shrink-0" />
      <span className="text-sm font-semibold text-slate-700">{label}</span>
    </div>
    <span className="text-sm text-slate-500 text-right ml-4">{value}</span>
  </div>
);

const EligibilityInfoPage = () => {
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
              <RiUserHeartLine size={28} className="text-white" />
            </div>
            <div>
              <h1 className="text-3xl md:text-4xl font-black">Eligibility Information</h1>
              <p className="text-white/70 text-sm mt-1">Who can donate blood & plasma on MedBridge?</p>
            </div>
          </div>
          <p className="text-white/80 max-w-2xl leading-relaxed">
            Donation eligibility is calculated automatically based on your medical record. Here are the
            clinical criteria used — all checks are verified by the hospital on donation day.
          </p>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-4xl mx-auto px-6 py-12 space-y-8">

        {/* Quick CTAs */}
        <div className="grid sm:grid-cols-2 gap-4">
          <div className="bg-gradient-to-br from-[#b7131a]/5 to-[#db322f]/10 border border-[#db322f]/20 rounded-2xl p-6 text-center">
            <RiDropLine size={32} className="text-[#db322f] mx-auto mb-2" />
            <h3 className="font-black text-slate-800 mb-1">Whole Blood</h3>
            <p className="text-slate-500 text-sm">Donate every 56 days</p>
          </div>
          <div className="bg-gradient-to-br from-purple-500/5 to-purple-600/10 border border-purple-200 rounded-2xl p-6 text-center">
            <RiHeartPulseLine size={32} className="text-[#8a30b0] mx-auto mb-2" />
            <h3 className="font-black text-slate-800 mb-1">Plasma</h3>
            <p className="text-slate-500 text-sm">Donate up to 24 times/year</p>
          </div>
        </div>

        {/* Blood Criteria */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
          <div className="flex items-center gap-3 px-6 py-4 border-b border-slate-100 bg-red-50/50">
            <RiDropLine size={20} className="text-[#db322f]" />
            <h2 className="font-black text-slate-800">Whole Blood Donation Criteria</h2>
          </div>
          <div className="px-6 py-2">
            {BLOOD_CRITERIA.map((c) => (
              <CriteriaRow key={c.label} {...c} />
            ))}
          </div>
          <div className="px-6 py-3 bg-amber-50/50 border-t border-amber-100">
            <p className="text-xs text-amber-700 flex items-start gap-2">
              <RiAlertLine size={14} className="flex-shrink-0 mt-0.5" />
              Optional fields (hemoglobin, blood pressure, pulse, temperature) are checked only if provided.
              All values are clinically verified at the hospital before donation.
            </p>
          </div>
        </div>

        {/* Plasma Criteria */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
          <div className="flex items-center gap-3 px-6 py-4 border-b border-slate-100 bg-purple-50/50">
            <RiHeartPulseLine size={20} className="text-[#8a30b0]" />
            <h2 className="font-black text-slate-800">Plasma Donation Criteria</h2>
          </div>
          <div className="px-6 py-2">
            {PLASMA_CRITERIA.map((c) => (
              <CriteriaRow key={c.label} {...c} />
            ))}
          </div>
          <div className="px-6 py-3 bg-purple-50/50 border-t border-purple-100">
            <p className="text-xs text-[#8a30b0] flex items-start gap-2">
              <RiAlertLine size={14} className="flex-shrink-0 mt-0.5" />
              Plasma uses ABO compatibility only — Rh factor (+ or –) does not affect plasma eligibility.
            </p>
          </div>
        </div>

        {/* Temporary Disqualifiers */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
          <div className="flex items-center gap-3 px-6 py-4 border-b border-slate-100 bg-slate-50">
            <RiScales3Line size={20} className="text-slate-600" />
            <h2 className="font-black text-slate-800">Common Temporary Disqualifiers</h2>
          </div>
          <div className="px-6 py-5 space-y-3">
            {DISQUALIFIERS.map((d) => (
              <div key={d} className="flex items-start gap-3">
                <div className="w-6 h-6 rounded-full bg-red-50 flex items-center justify-center flex-shrink-0">
                  <RiCloseLine size={14} className="text-red-500" />
                </div>
                <p className="text-sm text-slate-600">{d}</p>
              </div>
            ))}
          </div>
        </div>

        {/* CTA */}
        <div className="bg-gradient-to-r from-[#b7131a] to-[#db322f] rounded-2xl p-8 text-center text-white">
          <h2 className="text-2xl font-black mb-2">Ready to Check Your Eligibility?</h2>
          <p className="text-white/70 mb-6">
            Create an account, complete your medical record, and MedBridge will instantly calculate your eligibility.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Link
              to="/register"
              className="inline-flex items-center justify-center gap-2 bg-white text-[#db322f] font-black px-6 py-3 rounded-xl hover:bg-red-50 transition-colors"
            >
              Register as Donor
            </Link>
            <Link
              to="/login"
              className="inline-flex items-center justify-center gap-2 bg-white/20 text-white font-bold px-6 py-3 rounded-xl hover:bg-white/30 transition-colors"
            >
              Sign In
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default EligibilityInfoPage;
