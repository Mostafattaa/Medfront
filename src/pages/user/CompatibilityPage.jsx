import { useQuery } from '@tanstack/react-query'
import { getCompatibility } from '../../api/user.api'
import LoadingSpinner from '../../components/shared/LoadingSpinner.jsx'
import BloodTypeBadge from '../../components/shared/BloodTypeBadge.jsx'
import { RiArrowRightLine } from 'react-icons/ri'
import { Link } from 'react-router-dom'

const BLOOD_COMPAT = {
  'O-':['O-','O+','A-','A+','B-','B+','AB-','AB+'],'O+':['O+','A+','B+','AB+'],
  'A-':['A-','A+','AB-','AB+'],'A+':['A+','AB+'],'B-':['B-','B+','AB-','AB+'],
  'B+':['B+','AB+'],'AB-':['AB-','AB+'],'AB+':['AB+'],
}
const BLOOD_RECEIVE = {
  'O-':['O-'],'O+':['O-','O+'],'A-':['O-','A-'],'A+':['O-','O+','A-','A+'],
  'B-':['O-','B-'],'B+':['O-','O+','B-','B+'],'AB-':['O-','A-','B-','AB-'],
  'AB+':['O-','O+','A-','A+','B-','B+','AB-','AB+'],
}
const BLOOD_TYPES = ['O-','O+','A-','A+','B-','B+','AB-','AB+']

const CompatibilityPage = () => {
  const { data, isLoading } = useQuery({ queryKey: ['compatibility'], queryFn: getCompatibility })
  const compat = data?.data
  const bloodType = compat?.bloodType

  if (isLoading) return <LoadingSpinner fullPage />

  if (!bloodType) return (
    <div className="text-center py-16">
      <p className="text-slate-400 mb-4">Complete your medical record to see compatibility.</p>
      <Link to="/medical-record" className="text-primary font-bold hover:underline flex items-center gap-1 justify-center">
        Go to Medical Record <RiArrowRightLine size={14} />
      </Link>
    </div>
  )

  const donateTo = BLOOD_COMPAT[bloodType] || []
  const receiveFrom = BLOOD_RECEIVE[bloodType] || []

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <h1 className="text-2xl font-black text-slate-800">Blood Compatibility</h1>

      {/* User blood type */}
      <div className="bg-gradient-to-r from-[#b7131a] to-[#db322f] rounded-2xl p-6 text-white text-center">
        <p className="text-white/70 text-sm font-semibold mb-2">Your Blood Type</p>
        <BloodTypeBadge type={bloodType} size="lg" />
        <p className="text-white/60 text-xs mt-3">Based on your medical record</p>
      </div>

      {/* Donate / Receive */}
      <div className="grid md:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl p-6 shadow-sm border border-slate-100">
          <h3 className="text-xs font-black uppercase tracking-wider text-[#b7131a] mb-4">Can Donate Blood To</h3>
          <div className="flex flex-wrap gap-2">
            {donateTo.map(t => <BloodTypeBadge key={t} type={t} />)}
          </div>
          <p className="text-xs text-slate-400 mt-4">You can donate whole blood to these {donateTo.length} blood type{donateTo.length !== 1 ? 's' : ''}.</p>
        </div>
        <div className="bg-white rounded-xl p-6 shadow-sm border border-slate-100">
          <h3 className="text-xs font-black uppercase tracking-wider text-[#0060a8] mb-4">Can Receive Blood From</h3>
          <div className="flex flex-wrap gap-2">
            {receiveFrom.map(t => <BloodTypeBadge key={t} type={t} />)}
          </div>
          <p className="text-xs text-slate-400 mt-4">You can receive whole blood from these {receiveFrom.length} blood type{receiveFrom.length !== 1 ? 's' : ''}.</p>
        </div>
      </div>

      {/* Full matrix */}
      <div className="bg-white rounded-xl shadow-sm p-4 sm:p-6 overflow-hidden">
        <h3 className="font-black text-slate-700 mb-4 mobile-text-sm uppercase tracking-wider">Full Blood Compatibility Matrix</h3>
        <p className="text-[10px] sm:text-xs text-slate-400 mb-4">Rows = Donor · Columns = Recipient · ✔ = Compatible</p>
        <div className="table-scroll rounded-lg border border-slate-50">
          <table className="table-compact text-center border-collapse text-[10px] sm:text-xs">
            <thead>
              <tr>
                <th className="p-3 bg-slate-50 text-slate-400 font-bold sticky left-0 z-10 min-w-[80px]">Donor ↓</th>
                {BLOOD_TYPES.map(t => (
                  <th key={t} className={`p-3 font-black text-white min-w-[45px] ${t === bloodType ? 'bg-[#b7131a]' : 'bg-slate-600'}`}>{t}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {BLOOD_TYPES.map(donor => (
                <tr key={donor} className={donor === bloodType ? 'bg-red-50' : 'hover:bg-slate-50'}>
                  <td className={`p-3 font-black sticky left-0 z-10 border-r border-slate-100 ${donor === bloodType ? 'text-[#b7131a]' : 'text-slate-600'} bg-slate-50`}>{donor}</td>
                  {BLOOD_TYPES.map(recipient => {
                    const compat = BLOOD_COMPAT[donor]?.includes(recipient)
                    return <td key={recipient} className={`p-3 font-bold ${compat ? 'text-green-600' : 'text-slate-200'}`}>{compat ? '✔' : '–'}</td>
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Plasma note */}
      <div className="bg-purple-50 rounded-xl p-4 border border-purple-100">
        <h3 className="font-bold text-[#8a30b0] text-sm mb-2">Plasma Compatibility</h3>
        <p className="text-xs text-slate-500 leading-relaxed">
          Plasma compatibility uses ABO group only — Rh factor (+ or –) is irrelevant. AB is the universal plasma donor. O is the universal plasma recipient.
        </p>
      </div>
    </div>
  )
}

export default CompatibilityPage
