import { Link } from "react-router-dom";
import { RiArrowLeftLine, RiDropLine, RiHeartPulseLine, RiCheckLine } from "react-icons/ri";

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
const BLOOD_RECEIVE = {
  "O-": ["O-"],
  "O+": ["O-", "O+"],
  "A-": ["O-", "A-"],
  "A+": ["O-", "O+", "A-", "A+"],
  "B-": ["O-", "B-"],
  "B+": ["O-", "O+", "B-", "B+"],
  "AB-": ["O-", "A-", "B-", "AB-"],
  "AB+": ["O-", "O+", "A-", "A+", "B-", "B+", "AB-", "AB+"],
};
const BLOOD_TYPES = ["O-", "O+", "A-", "A+", "B-", "B+", "AB-", "AB+"];

const TYPE_INFO = [
  { type: "O-", label: "Universal Donor", color: "bg-red-600", desc: "Can donate to ALL blood types. Most needed in emergencies." },
  { type: "O+", label: "Most Common", color: "bg-red-500", desc: "Can donate to all Rh+ types. About 38% of people have O+." },
  { type: "A-", label: "Rare", color: "bg-orange-500", desc: "Can donate to A and AB types regardless of Rh." },
  { type: "A+", label: "Common", color: "bg-orange-400", desc: "Second most common blood type (34%)." },
  { type: "B-", label: "Rare", color: "bg-blue-500", desc: "Can donate to B and AB types regardless of Rh." },
  { type: "B+", label: "Common", color: "bg-blue-400", desc: "Can donate to B+ and AB+ recipients." },
  { type: "AB-", label: "Rare", color: "bg-purple-600", desc: "Universal plasma donor; rare blood type." },
  { type: "AB+", label: "Universal Recipient", color: "bg-purple-500", desc: "Can receive from ALL blood types. Also a great plasma donor." },
];

const Badge = ({ type, highlighted = false }) => (
  <span
    className={`inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-black border ${
      highlighted
        ? "bg-[#db322f] text-white border-[#db322f]"
        : "bg-white text-slate-700 border-slate-200"
    }`}
  >
    {type}
  </span>
);

const CompatibilityInfoPage = () => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-red-50/30">
      {/* Hero */}
      <div className="bg-gradient-to-r from-[#b7131a] to-[#db322f] text-white py-16 px-6">
        <div className="max-w-5xl mx-auto">
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-white/70 hover:text-white text-sm mb-6 transition-colors"
          >
            <RiArrowLeftLine size={16} /> Back to Home
          </Link>
          <div className="flex items-center gap-4 mb-4">
            <div className="w-14 h-14 bg-white/20 rounded-2xl flex items-center justify-center">
              <RiDropLine size={28} className="text-white" />
            </div>
            <div>
              <h1 className="text-3xl md:text-4xl font-black">Blood Compatibility Guide</h1>
              <p className="text-white/70 text-sm mt-1">Understand which blood types are compatible for donation</p>
            </div>
          </div>
          <p className="text-white/80 max-w-2xl leading-relaxed">
            Blood type compatibility is critical for safe transfusions. Learn who can donate to whom,
            and which types are universal donors or receivers.
          </p>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-5xl mx-auto px-6 py-12 space-y-10">

        {/* Universal types highlight */}
        <div className="grid sm:grid-cols-2 gap-6">
          <div className="bg-gradient-to-br from-[#b7131a]/5 to-[#db322f]/10 border-2 border-[#db322f]/30 rounded-2xl p-6">
            <div className="flex items-center gap-3 mb-3">
              <span className="bg-[#db322f] text-white text-sm font-black px-3 py-1 rounded-full">O−</span>
              <h3 className="font-black text-slate-800">Universal Blood Donor</h3>
            </div>
            <p className="text-slate-600 text-sm leading-relaxed">
              O negative blood can be transfused to patients of any blood type. It is the most critical
              type in emergency situations when there is no time to type the patient&apos;s blood.
            </p>
          </div>
          <div className="bg-gradient-to-br from-purple-500/5 to-purple-600/10 border-2 border-purple-200 rounded-2xl p-6">
            <div className="flex items-center gap-3 mb-3">
              <span className="bg-[#8a30b0] text-white text-sm font-black px-3 py-1 rounded-full">AB+</span>
              <h3 className="font-black text-slate-800">Universal Blood Recipient</h3>
            </div>
            <p className="text-slate-600 text-sm leading-relaxed">
              AB positive individuals can receive blood from any donor. They are also universal
              plasma donors — their plasma can be given to patients of any blood type.
            </p>
          </div>
        </div>

        {/* Blood type cards */}
        <div>
          <h2 className="text-xl font-black text-slate-800 mb-4">All Blood Types at a Glance</h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {TYPE_INFO.map(({ type, label, color, desc }) => {
              const donateTo = BLOOD_COMPAT[type] || [];
              const receiveFrom = BLOOD_RECEIVE[type] || [];
              return (
                <div key={type} className="bg-white rounded-xl border border-slate-100 shadow-sm overflow-hidden">
                  <div className={`${color} text-white px-4 py-3 flex items-center justify-between`}>
                    <span className="text-xl font-black">{type}</span>
                    <span className="text-xs bg-white/20 px-2 py-0.5 rounded-full font-semibold">{label}</span>
                  </div>
                  <div className="p-4 space-y-3">
                    <p className="text-xs text-slate-500 leading-relaxed">{desc}</p>
                    <div>
                      <p className="text-xs font-bold text-slate-400 uppercase tracking-wide mb-1">Can Donate To</p>
                      <div className="flex flex-wrap gap-1">
                        {donateTo.map((t) => (
                          <span key={t} className="text-xs bg-red-50 text-[#b7131a] font-bold px-2 py-0.5 rounded-md border border-red-100">{t}</span>
                        ))}
                      </div>
                    </div>
                    <div>
                      <p className="text-xs font-bold text-slate-400 uppercase tracking-wide mb-1">Can Receive From</p>
                      <div className="flex flex-wrap gap-1">
                        {receiveFrom.map((t) => (
                          <span key={t} className="text-xs bg-blue-50 text-[#0060a8] font-bold px-2 py-0.5 rounded-md border border-blue-100">{t}</span>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Compatibility Matrix */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-100 bg-slate-50">
            <h2 className="font-black text-slate-800">Full Blood Compatibility Matrix</h2>
            <p className="text-xs text-slate-400 mt-1">Rows = Donor · Columns = Recipient · ✔ = Compatible</p>
          </div>
          <div className="overflow-x-auto p-4">
            <table className="text-center border-collapse text-xs w-full min-w-[500px]">
              <thead>
                <tr>
                  <th className="p-3 bg-slate-50 text-slate-400 font-bold sticky left-0 z-10 min-w-[70px] rounded-tl-lg">Donor ↓</th>
                  {BLOOD_TYPES.map((t) => (
                    <th key={t} className="p-3 font-black text-white bg-slate-600 min-w-[45px]">{t}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {BLOOD_TYPES.map((donor) => (
                  <tr key={donor} className="hover:bg-slate-50">
                    <td className="p-3 font-black sticky left-0 z-10 border-r border-slate-100 text-slate-700 bg-slate-50">{donor}</td>
                    {BLOOD_TYPES.map((recipient) => {
                      const compatible = BLOOD_COMPAT[donor]?.includes(recipient);
                      return (
                        <td key={recipient} className={`p-3 font-bold ${compatible ? "text-green-600 bg-green-50" : "text-slate-200"}`}>
                          {compatible ? <RiCheckLine size={14} className="mx-auto" /> : "–"}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Plasma section */}
        <div className="bg-purple-50 rounded-2xl border border-purple-100 p-6">
          <div className="flex items-center gap-3 mb-4">
            <RiHeartPulseLine size={22} className="text-[#8a30b0]" />
            <h2 className="font-black text-slate-800">Plasma Compatibility</h2>
          </div>
          <div className="grid sm:grid-cols-2 gap-4 text-sm text-slate-600">
            <div>
              <p className="font-bold text-[#8a30b0] mb-2">Key Difference</p>
              <p className="leading-relaxed">
                Plasma compatibility is the <strong>opposite</strong> of blood — AB is the universal plasma donor,
                and O is the universal plasma recipient.
              </p>
            </div>
            <div>
              <p className="font-bold text-[#8a30b0] mb-2">Why Rh Doesn&apos;t Matter</p>
              <p className="leading-relaxed">
                Plasma does not contain red blood cells, so the Rh factor (+ or –) is irrelevant.
                Only the ABO group determines plasma compatibility.
              </p>
            </div>
          </div>
          <div className="mt-4 grid grid-cols-2 gap-3">
            <div className="bg-white rounded-xl p-3 border border-purple-100 text-center">
              <Badge type="AB+" highlighted />
              <p className="text-xs text-slate-500 mt-2">Universal Plasma Donor</p>
            </div>
            <div className="bg-white rounded-xl p-3 border border-purple-100 text-center">
              <Badge type="O-" />
              <p className="text-xs text-slate-500 mt-2">Universal Plasma Recipient</p>
            </div>
          </div>
        </div>

        {/* CTA */}
        <div className="bg-gradient-to-r from-[#b7131a] to-[#db322f] rounded-2xl p-8 text-center text-white">
          <h2 className="text-2xl font-black mb-2">Know Your Blood Type?</h2>
          <p className="text-white/70 mb-6">
            Register on MedBridge, add your blood type to your medical record, and instantly see your
            personalized compatibility profile.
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

export default CompatibilityInfoPage;
