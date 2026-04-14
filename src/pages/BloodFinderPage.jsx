import { useState } from "react";
import { Link } from "react-router-dom";
import {
  RiArrowRightLine,
  RiDropLine,
  RiTestTubeLine,
  RiInformationLine,
} from "react-icons/ri";

const BLOOD_TYPES = ["O-", "O+", "A-", "A+", "B-", "B+", "AB-", "AB+"];

const BLOOD_DONATE_TO = {
  "O-": ["O-", "O+", "A-", "A+", "B-", "B+", "AB-", "AB+"],
  "O+": ["O+", "A+", "B+", "AB+"],
  "A-": ["A-", "A+", "AB-", "AB+"],
  "A+": ["A+", "AB+"],
  "B-": ["B-", "B+", "AB-", "AB+"],
  "B+": ["B+", "AB+"],
  "AB-": ["AB-", "AB+"],
  "AB+": ["AB+"],
};
const BLOOD_RECEIVE_FROM = {
  "O-": ["O-"],
  "O+": ["O-", "O+"],
  "A-": ["O-", "A-"],
  "A+": ["O-", "O+", "A-", "A+"],
  "B-": ["O-", "B-"],
  "B+": ["O-", "O+", "B-", "B+"],
  "AB-": ["O-", "A-", "B-", "AB-"],
  "AB+": ["O-", "O+", "A-", "A+", "B-", "B+", "AB-", "AB+"],
};
const PLASMA_DONATE_TO = {
  AB: ["AB", "A", "B", "O"],
  A: ["A", "O"],
  B: ["B", "O"],
  O: ["O"],
};
const toABO = (bt) => bt.replace("+", "").replace("-", "");

const ELIGIBILITY_RULES = [
  { label: "Minimum Age", blood: "18 years", plasma: "18 years" },
  { label: "Maximum Age", blood: "65 years", plasma: "No limit" },
  { label: "Minimum Weight", blood: "50 kg", plasma: "50 kg" },
  {
    label: "Hemoglobin",
    blood: "≥13.0 g/dL (M) / ≥12.5 g/dL (F)",
    plasma: "Not required",
  },
  { label: "Protein Level", blood: "Not required", plasma: "≥6.0 g/dL" },
  {
    label: "Wait Between Donations",
    blood: "56 days (8 weeks)",
    plasma: "7 days",
  },
  { label: "Max Per Year", blood: "~6 times", plasma: "24 times" },
  {
    label: "Donation Duration",
    blood: "8–10 minutes",
    plasma: "45–60 minutes",
  },
];

export default function BloodFinderPage() {
  const [selected, setSelected] = useState(null);

  const abo = selected ? toABO(selected) : null;
  const donateTo = selected ? BLOOD_DONATE_TO[selected] : [];
  const receiveFrom = selected ? BLOOD_RECEIVE_FROM[selected] : [];
  const plasmaDonateTo = abo ? PLASMA_DONATE_TO[abo] || [] : [];

  return (
    <div className="min-h-screen bg-gray-50 font-sans">
      {/* Hero */}
      <section className="bg-[#1a1a2e] py-16 px-6">
        <div className="max-w-3xl mx-auto text-center">
          <span className="inline-block bg-red-600/20 border border-red-500/30 text-red-400 text-xs font-bold px-4 py-1.5 rounded-full mb-5 uppercase tracking-wider">
            Blood Finder
          </span>
          <h1 className="text-4xl font-black text-white mb-3">
            Find Your Blood Compatibility
          </h1>
          <p className="text-white/60">
            Select your blood type to instantly see who you can donate to and
            receive from.
          </p>
        </div>
      </section>

      {/* Blood type selector */}
      <section className="py-12 px-6">
        <div className="max-w-3xl mx-auto">
          <h2 className="text-lg font-black text-gray-700 mb-4 text-center">
            Select Your Blood Type
          </h2>
          <div className="grid grid-cols-4 md:grid-cols-8 gap-3">
            {BLOOD_TYPES.map((bt) => (
              <button
                key={bt}
                onClick={() => setSelected(bt === selected ? null : bt)}
                className={`py-4 rounded-2xl font-black text-sm transition-all border-2 ${
                  selected === bt
                    ? "bg-red-600 text-white border-red-600 shadow-lg scale-105"
                    : "bg-white text-gray-700 border-gray-200 hover:border-red-300 hover:text-red-600"
                }`}
              >
                {bt}
              </button>
            ))}
          </div>

          {selected && (
            <div className="mt-8 grid md:grid-cols-3 gap-5">
              {/* Donate blood to */}
              <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm">
                <div className="flex items-center gap-2 mb-4">
                  <div className="w-8 h-8 bg-red-100 rounded-lg flex items-center justify-center">
                    <RiDropLine size={16} className="text-red-600" />
                  </div>
                  <h3 className="font-black text-gray-900 text-sm">
                    Donate Blood To
                  </h3>
                </div>
                <div className="flex flex-wrap gap-2">
                  {donateTo.map((bt) => (
                    <span
                      key={bt}
                      className={`px-3 py-1.5 rounded-full text-sm font-bold ${bt === selected ? "bg-red-600 text-white" : "bg-red-50 text-red-700"}`}
                    >
                      {bt}
                    </span>
                  ))}
                </div>
              </div>

              {/* Receive blood from */}
              <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm">
                <div className="flex items-center gap-2 mb-4">
                  <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
                    <RiDropLine size={16} className="text-blue-600" />
                  </div>
                  <h3 className="font-black text-gray-900 text-sm">
                    Receive Blood From
                  </h3>
                </div>
                <div className="flex flex-wrap gap-2">
                  {receiveFrom.map((bt) => (
                    <span
                      key={bt}
                      className={`px-3 py-1.5 rounded-full text-sm font-bold ${bt === selected ? "bg-blue-600 text-white" : "bg-blue-50 text-blue-700"}`}
                    >
                      {bt}
                    </span>
                  ))}
                </div>
              </div>

              {/* Donate plasma to */}
              <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm">
                <div className="flex items-center gap-2 mb-4">
                  <div className="w-8 h-8 bg-violet-100 rounded-lg flex items-center justify-center">
                    <RiTestTubeLine size={16} className="text-violet-600" />
                  </div>
                  <h3 className="font-black text-gray-900 text-sm">
                    Donate Plasma To
                  </h3>
                </div>
                <div className="flex flex-wrap gap-2">
                  {plasmaDonateTo.map((bt) => (
                    <span
                      key={bt}
                      className={`px-3 py-1.5 rounded-full text-sm font-bold ${bt === abo ? "bg-violet-600 text-white" : "bg-violet-50 text-violet-700"}`}
                    >
                      {bt}
                    </span>
                  ))}
                </div>
                <p className="text-xs text-gray-400 mt-3">
                  Plasma uses ABO only — Rh factor (±) doesn&apos;t matter
                </p>
              </div>
            </div>
          )}

          {!selected && (
            <div className="mt-8 flex items-center gap-3 bg-blue-50 border border-blue-100 rounded-2xl p-5 text-blue-700">
              <RiInformationLine size={20} className="flex-shrink-0" />
              <p className="text-sm font-medium">
                Select a blood type above to see your full compatibility chart.
              </p>
            </div>
          )}
        </div>
      </section>

      {/* Eligibility table */}
      <section className="py-12 px-6 bg-white">
        <div className="max-w-3xl mx-auto">
          <h2 className="text-2xl font-black text-gray-900 mb-2">
            Donation Eligibility Requirements
          </h2>
          <p className="text-gray-500 mb-8 text-sm">
            MedBridge automatically checks these when you submit your medical
            record.
          </p>
          <div className="overflow-x-auto rounded-2xl border border-gray-100">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-100">
                  <th className="px-5 py-3 text-left text-xs font-black text-gray-400 uppercase">
                    Requirement
                  </th>
                  <th className="px-5 py-3 text-left text-xs font-black text-red-500 uppercase">
                    Blood
                  </th>
                  <th className="px-5 py-3 text-left text-xs font-black text-violet-500 uppercase">
                    Plasma
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {ELIGIBILITY_RULES.map(({ label, blood, plasma }) => (
                  <tr key={label} className="hover:bg-gray-50 transition">
                    <td className="px-5 py-3 font-semibold text-gray-700">
                      {label}
                    </td>
                    <td className="px-5 py-3 text-gray-500">{blood}</td>
                    <td className="px-5 py-3 text-gray-500">{plasma}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-14 px-6">
        <div className="max-w-xl mx-auto text-center">
          <h2 className="text-2xl font-black text-gray-900 mb-3">
            Ready to Check Your Eligibility?
          </h2>
          <p className="text-gray-500 mb-8">
            Register and complete your medical record — MedBridge calculates
            everything automatically.
          </p>
          <Link
            to="/register"
            className="inline-flex items-center gap-2 bg-red-600 text-white font-black px-8 py-3 rounded-xl hover:bg-red-700 transition shadow-sm"
          >
            Get Started <RiArrowRightLine size={16} />
          </Link>
        </div>
      </section>
    </div>
  );
}
