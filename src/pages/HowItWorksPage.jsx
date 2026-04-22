import { Link } from 'react-router-dom'
import {
  RiUserAddLine, RiFileList3Line, RiDropLine, RiHospitalLine,
  RiArrowRightLine, RiShieldCheckLine, RiMapPinLine, RiAlertLine,
  RiBellLine, RiCalendarLine,
} from 'react-icons/ri'
import { MdBloodtype } from 'react-icons/md'

const STEPS = [
  {
    step: '01', icon: RiUserAddLine, color: 'bg-red-600', title: 'Register & Verify',
    desc: 'Create your account with your name, email, and phone. Verify your email with a 6-digit OTP sent instantly.',
    details: ['Takes under 3 minutes', 'Email OTP verification', 'Secure password hashing'],
  },
  {
    step: '02', icon: RiFileList3Line, color: 'bg-blue-600', title: 'Complete Medical Record',
    desc: 'Enter your health data once — weight, blood type, hemoglobin, blood pressure. Eligibility is calculated automatically.',
    details: ['Blood & plasma eligibility auto-calculated', 'Tracks last donation dates', 'Updates eligibility on every save'],
  },
  {
    step: '03', icon: RiDropLine, color: 'bg-purple-600', title: 'Donate or Request Blood',
    desc: 'Submit a donation offer or request blood for yourself or a patient. Mark urgent requests for instant nearby alerts.',
    details: ['Blood & plasma donation supported', 'Urgent requests notify nearby donors', 'Location-based matching within 15km'],
  },
  {
    step: '04', icon: RiHospitalLine, color: 'bg-green-600', title: 'Hospital Reviews & Schedules',
    desc: 'A verified hospital reviews your request, approves it, and schedules your appointment — all within the platform.',
    details: ['Hospital assigns compatible donor', 'Appointment scheduled in-app', 'Notifications sent at every step'],
  },
]

const FEATURES = [
  { icon: RiShieldCheckLine, title: 'Blockchain Verified', desc: 'Every donation is recorded on an immutable ledger — full transparency from donor to patient.', color: 'text-violet-600', bg: 'bg-violet-50' },
  { icon: RiMapPinLine, title: 'Geo Matching', desc: 'Donors and hospitals are matched by proximity — urgent requests reach nearby donors within seconds.', color: 'text-blue-600', bg: 'bg-blue-50' },
  { icon: RiAlertLine, title: 'Emergency Alerts', desc: 'Urgent cases trigger push notifications to all available donors within 15km radius instantly.', color: 'text-red-600', bg: 'bg-red-50' },
  { icon: RiBellLine, title: 'Real-time Notifications', desc: 'Get notified when your request is matched, approved, or when an appointment is scheduled.', color: 'text-orange-600', bg: 'bg-orange-50' },
  { icon: RiCalendarLine, title: 'Appointment Scheduling', desc: 'Hospitals schedule appointments directly in the platform — no phone calls needed.', color: 'text-green-600', bg: 'bg-green-50' },
  { icon: MdBloodtype, title: 'Dual Donation Types', desc: 'Both whole blood and plasma donation supported with separate eligibility engines and tracking.', color: 'text-pink-600', bg: 'bg-pink-50' },
]

export default function HowItWorksPage() {
  return (
    <div className="min-h-screen bg-gray-50 font-sans">
      {/* Hero */}
      <section className="bg-[#1a1a2e] py-20 px-6">
        <div className="max-w-4xl mx-auto text-center">
          <span className="inline-block bg-red-600/20 border border-red-500/30 text-red-400 text-xs font-bold px-4 py-1.5 rounded-full mb-6 uppercase tracking-wider">
            How It Works
          </span>
          <h1 className="text-5xl font-black text-white mb-4 leading-tight">
            From Registration to<br /><span className="text-red-500">Saving a Life</span>
          </h1>
          <p className="text-white/60 text-lg max-w-xl mx-auto">
            MedBridge makes blood and plasma donation simple, transparent, and fast — for both donors and patients.
          </p>
        </div>
      </section>

      {/* Steps */}
      <section className="py-20 px-6">
        <div className="max-w-4xl mx-auto">
          <div className="space-y-8">
            {STEPS.map(({ step, icon: Icon, color, title, desc, details }, i) => (
              <div key={step} className="flex gap-6 bg-white rounded-2xl p-8 shadow-sm border border-gray-100 hover:shadow-md transition-all">
                <div className="flex flex-col items-center gap-2 flex-shrink-0">
                  <div className={`w-14 h-14 ${color} rounded-2xl flex items-center justify-center shadow-lg`}>
                    <Icon size={24} className="text-white" />
                  </div>
                  {i < STEPS.length - 1 && <div className="w-0.5 flex-1 bg-gray-100 min-h-8" />}
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <span className="text-xs font-black text-gray-300 uppercase tracking-widest">Step {step}</span>
                  </div>
                  <h3 className="text-xl font-black text-gray-900 mb-2">{title}</h3>
                  <p className="text-gray-500 mb-4 leading-relaxed">{desc}</p>
                  <div className="flex flex-wrap gap-2">
                    {details.map(d => (
                      <span key={d} className="text-xs font-semibold bg-gray-100 text-gray-600 px-3 py-1 rounded-full">{d}</span>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-20 px-6 bg-white">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-14">
            <h2 className="text-3xl font-black text-gray-900 mb-3">Platform Features</h2>
            <p className="text-gray-500">Everything built to make donation safe, fast, and transparent.</p>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {FEATURES.map(({ icon: Icon, title, desc, color, bg }) => (
              <div key={title} className="flex gap-4 p-6 rounded-2xl border border-gray-100 hover:shadow-md transition-all">
                <div className={`w-11 h-11 ${bg} rounded-xl flex items-center justify-center flex-shrink-0`}>
                  <Icon size={20} className={color} />
                </div>
                <div>
                  <h4 className="font-bold text-gray-900 mb-1">{title}</h4>
                  <p className="text-sm text-gray-500 leading-relaxed">{desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-16 px-6">
        <div className="max-w-2xl mx-auto bg-gradient-to-r from-red-600 to-red-700 rounded-3xl p-12 text-center text-white">
          <h2 className="text-3xl font-black mb-3">Ready to Get Started?</h2>
          <p className="text-red-100 mb-8">Join thousands of Egyptian donors and patients on MedBridge.</p>
          <div className="flex flex-wrap justify-center gap-4">
            <Link to="/register" className="bg-white text-red-600 font-black px-8 py-3 rounded-xl hover:shadow-lg hover:scale-105 transition-all flex items-center gap-2">
              Register Now <RiArrowRightLine size={16} />
            </Link>
            <Link to="/about" className="border-2 border-white text-white font-bold px-8 py-3 rounded-xl hover:bg-white/10 transition-all">
              Learn More
            </Link>
          </div>
        </div>
      </section>
    </div>
  )
}
