import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { getBloodBoard, acceptBloodBoardRequest, getEligibility } from '../../api/user.api'
import LoadingSpinner from '../../components/shared/LoadingSpinner.jsx'
import BloodTypeBadge from '../../components/shared/BloodTypeBadge.jsx'
import EmptyState from '../../components/shared/EmptyState.jsx'
import { RiAlertLine, RiMapPinLine, RiPhoneLine, RiMailLine, RiCalendarLine, RiDropLine, RiHeartLine } from 'react-icons/ri'
import { Link } from 'react-router-dom'
import toast from 'react-hot-toast'

const BLOOD_TYPES = ['All', 'O-', 'O+', 'A-', 'A+', 'B-', 'B+', 'AB-', 'AB+']

const BloodBoardPage = () => {
  const [filter, setFilter] = useState('All')
  const [urgentOnly, setUrgentOnly] = useState(false)
  const qc = useQueryClient()

  const { data, isLoading } = useQuery({ queryKey: ['blood-board'], queryFn: getBloodBoard })
  const { data: eligData } = useQuery({ queryKey: ['eligibility'], queryFn: getEligibility, retry: false })
  const elig = eligData?.data
  const isEligible = elig?.blood?.eligible || elig?.plasma?.eligible

  const acceptMut = useMutation({
    mutationFn: acceptBloodBoardRequest,
    onSuccess: () => {
      qc.invalidateQueries(['blood-board'])
      toast.success('You have accepted this request. The requester will be notified.')
    },
    onError: (e) => toast.error(e.response?.data?.message || 'Failed to accept request'),
  })

  const all = Array.isArray(data?.data) ? data.data : []

  const requests = all.filter(r => {
    if (urgentOnly && !r.isUrgent) return false
    if (filter !== 'All' && r.bloodType !== filter) return false
    return true
  })

  if (isLoading) return <LoadingSpinner fullPage />

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-black text-slate-800">Blood Board</h1>
        <p className="text-slate-400 text-sm mt-1">
          Active blood requests from patients in need. If you can help, contact them directly.
        </p>
      </div>

      {/* Eligibility status banner */}
      {elig && (
        <div className={`rounded-xl p-4 flex items-center justify-between gap-3 ${isEligible ? 'bg-green-50 border border-green-200' : 'bg-amber-50 border border-amber-200'}`}>
          <div className="flex items-center gap-2">
            <RiHeartLine size={18} className={isEligible ? 'text-green-600' : 'text-amber-500'} />
            <span className={`text-sm font-bold ${isEligible ? 'text-green-700' : 'text-amber-700'}`}>
              {isEligible ? 'You are eligible to donate — you can respond to requests below.' : 'You are not currently eligible to donate.'}
            </span>
          </div>
          <Link to="/eligibility" className="text-xs font-bold text-slate-500 hover:underline flex-shrink-0">
            View eligibility
          </Link>
        </div>
      )}
      {!elig && (
        <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 flex items-center justify-between gap-3">
          <span className="text-sm font-bold text-blue-700">Complete your medical record to see if you can donate.</span>
          <Link to="/medical-record" className="text-xs font-bold text-blue-600 hover:underline flex-shrink-0">Set up record</Link>
        </div>
      )}

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="flex flex-wrap gap-2">
          {BLOOD_TYPES.map(t => (
            <button key={t} onClick={() => setFilter(t)}
              className={`px-3 py-1.5 rounded-full text-xs font-bold transition ${
                filter === t ? 'bg-red-600 text-white' : 'bg-white border border-slate-200 text-slate-600 hover:border-red-300'
              }`}>
              {t}
            </button>
          ))}
        </div>
        <button onClick={() => setUrgentOnly(!urgentOnly)}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold transition border ${
            urgentOnly ? 'bg-red-600 text-white border-red-600' : 'bg-white border-slate-200 text-slate-600 hover:border-red-300'
          }`}>
          <RiAlertLine size={12} /> Urgent Only
        </button>
      </div>

      {requests.length === 0 ? (
        <EmptyState icon={RiDropLine} title="No requests found" message="No active blood requests match your filters." />
      ) : (
        <div className="grid md:grid-cols-2 gap-4">
          {requests.map(r => (
            <div key={r._id}
              className={`bg-white rounded-xl p-5 shadow-sm border-l-4 hover:shadow-md transition-all ${
                r.isUrgent ? 'border-red-500' : 'border-blue-400'
              }`}>
              {/* Header */}
              <div className="flex items-start justify-between gap-3 mb-4">
                <div className="flex items-center gap-2 flex-wrap">
                  <BloodTypeBadge type={r.bloodType} />
                  {r.isUrgent && (
                    <span className="flex items-center gap-1 text-xs font-black text-red-600 bg-red-50 px-2 py-1 rounded-full animate-pulse">
                      <RiAlertLine size={12} /> EMERGENCY
                    </span>
                  )}
                </div>
                <span className={`text-xs font-bold px-2 py-1 rounded-full flex-shrink-0 ${
                  r.status === 'Pending' ? 'bg-yellow-50 text-yellow-700' : 'bg-blue-50 text-blue-700'
                }`}>
                  {r.status}
                </span>
              </div>

              {/* Details */}
              <div className="space-y-2 mb-4">
                {r.receivedDate && (
                  <div className="flex items-center gap-2 text-xs text-slate-500">
                    <RiCalendarLine size={13} className="flex-shrink-0" />
                    Needed by: {new Date(r.receivedDate).toLocaleDateString('en-EG', { day: 'numeric', month: 'short', year: 'numeric' })}
                  </div>
                )}
                {r.location?.address && (
                  <div className="flex items-center gap-2 text-xs text-slate-500">
                    <RiMapPinLine size={13} className="flex-shrink-0" />
                    <span className="truncate">{r.location.address}</span>
                  </div>
                )}
              </div>

              {/* Contact info */}
              {r.userId && (
                <div className={`rounded-xl p-3 space-y-2 ${r.isUrgent ? 'bg-red-50 border border-red-100' : 'bg-slate-50'}`}>
                  <p className="text-xs font-black text-slate-500 uppercase tracking-wide">Contact</p>
                  <p className="text-sm font-bold text-slate-800">
                    {r.userId.firstName} {r.userId.lastName}
                  </p>
                  {r.userId.phone && (
                    <a href={`tel:${r.userId.phone}`}
                      className="flex items-center gap-2 text-xs font-semibold text-blue-600 hover:underline">
                      <RiPhoneLine size={13} /> {r.userId.phone}
                    </a>
                  )}
                  {r.userId.email && (
                    <a href={`mailto:${r.userId.email}`}
                      className="flex items-center gap-2 text-xs font-semibold text-blue-600 hover:underline">
                      <RiMailLine size={13} /> {r.userId.email}
                    </a>
                  )}
                </div>
              )}

              {/* Donate action */}
              {isEligible && r.status === 'Pending' && (
                <button
                  onClick={() => acceptMut.mutate(r._id)}
                  disabled={acceptMut.isPending}
                  className="mt-3 w-full flex items-center justify-center gap-2 bg-red-600 text-white text-sm font-bold py-2.5 rounded-xl hover:bg-red-700 transition disabled:opacity-60"
                >
                  <RiHeartLine size={15} />
                  {acceptMut.isPending ? 'Sending...' : 'I Can Donate'}
                </button>
              )}
              {!isEligible && r.status === 'Pending' && (
                <Link to="/eligibility"
                  className="mt-3 w-full flex items-center justify-center gap-2 bg-slate-100 text-slate-500 text-xs font-bold py-2 rounded-xl hover:bg-slate-200 transition">
                  Check your eligibility
                </Link>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export default BloodBoardPage
