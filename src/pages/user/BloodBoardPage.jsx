import { useState, useEffect } from 'react'
import { useQuery, useMutation, useQueryClient, keepPreviousData } from '@tanstack/react-query'
import {
  getBloodBoard,
  acceptBloodBoardRequest,
  bookAppointment,
  getEligibility,
} from '../../api/user.api'
import LoadingSpinner from '../../components/shared/LoadingSpinner.jsx'
import BloodTypeBadge from '../../components/shared/BloodTypeBadge.jsx'
import EmptyState from '../../components/shared/EmptyState.jsx'
import {
  RiAlertLine,
  RiMapPinLine,
  RiPhoneLine,
  RiMailLine,
  RiCalendarLine,
  RiDropLine,
  RiHeartLine,
  RiHospitalLine,
  RiUserLine,
  RiStickyNoteLine,
  RiTimeLine,
  RiCheckLine,
  RiCloseLine,
  RiInformationLine,
} from 'react-icons/ri'
import { Link } from 'react-router-dom'
import toast from 'react-hot-toast'
import useAuthStore from '../../store/authStore'

const BLOOD_TYPES = ['All', 'O-', 'O+', 'A-', 'A+', 'B-', 'B+', 'AB-', 'AB+']

/* ── small helpers ──────────────────────────────────────────────────── */
const fmt = (d, opts = {}) =>
  d
    ? new Date(d).toLocaleDateString('en-EG', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
        ...opts,
      })
    : null

const calculateDistance = (coord1, coord2) => {
  if (!coord1 || !coord2) return null;
  const [lon1, lat1] = coord1;
  const [lon2, lat2] = coord2;

  const R = 6371; // Earth radius in km
  const dLat = (lat2 - lat1) * Math.PI / 180;  
  const dLon = (lon2 - lon1) * Math.PI / 180; 
  const a = 
    Math.sin(dLat/2) * Math.sin(dLat/2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * 
    Math.sin(dLon/2) * Math.sin(dLon/2); 
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a)); 
  return R * c; // Distance in km
}

/* ── Donate + Schedule modal ────────────────────────────────────────── */
const DonateModal = ({ request, onClose, onSuccess }) => {
  const qc = useQueryClient()
  const [date, setDate] = useState('')
  const [donationType, setDonationType] = useState('blood')

  const acceptMut = useMutation({ mutationFn: acceptBloodBoardRequest })
  const bookMut = useMutation({ mutationFn: bookAppointment })

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!date) return toast.error('Please choose an appointment date')
    try {
      // 1. Mark as matched on the board
      await acceptMut.mutateAsync(request._id)
      // 2. Book the appointment (pass hospitalId so hospital can also see it)
      await bookMut.mutateAsync({
        date,
        donationType,
        notes: `Responding to blood board request — ${request.bloodType} needed${
          request.location?.address ? ` at ${request.location.address}` : ''
        }`,
        ...(request.hospitalId?._id && { hospitalId: request.hospitalId._id }),
      })
      qc.invalidateQueries({ queryKey: ['blood-board'] })
      qc.invalidateQueries({ queryKey: ['appointments'] })
      qc.invalidateQueries({ queryKey: ['user-dashboard'] })
      toast.success('Thank you! Request accepted and appointment booked.')
      onSuccess()
    } catch (err) {
      toast.error(err.response?.data?.message || 'Something went wrong')
    }
  }

  const isPending = acceptMut.isPending || bookMut.isPending
  const minDate = new Date().toISOString().slice(0, 16)

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm">
      <div className="bg-white rounded-2xl w-full max-w-md shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="bg-gradient-to-r from-red-600 to-red-700 px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2 text-white">
            <RiHeartLine size={20} />
            <h3 className="font-black text-lg">Confirm Donation</h3>
          </div>
          <button
            onClick={onClose}
            className="text-white/70 hover:text-white transition"
          >
            <RiCloseLine size={22} />
          </button>
        </div>

        {/* Request summary */}
        <div className="px-6 pt-5 pb-3">
          <div className="bg-slate-50 rounded-xl p-4 space-y-2 mb-5">
            <p className="text-xs font-black text-slate-400 uppercase tracking-wide mb-3">
              Request Summary
            </p>
            <div className="flex items-center gap-2">
              <BloodTypeBadge type={request.bloodType} />
              {request.isUrgent && (
                <span className="flex items-center gap-1 text-[10px] font-black text-red-600 bg-red-50 px-2 py-0.5 rounded-full">
                  <RiAlertLine size={10} /> EMERGENCY
                </span>
              )}
            </div>
            {(request.hospitalId || request.userId) && (
              <p className="text-sm font-semibold text-slate-700 flex items-center gap-1.5">
                {request.hospitalId ? (
                  <>
                    <RiHospitalLine size={14} className="text-blue-500" />
                    {request.hospitalId.name}
                  </>
                ) : (
                  <>
                    <RiUserLine size={14} className="text-slate-400" />
                    {request.userId?.firstName} {request.userId?.lastName}
                  </>
                )}
              </p>
            )}
            {request.location?.address && (
              <p className="text-xs text-slate-500 flex items-center gap-1.5">
                <RiMapPinLine size={12} className="text-primary" />
                {request.location.address}
              </p>
            )}
            {request.receivedDate && (
              <p className="text-xs text-slate-500 flex items-center gap-1.5">
                <RiCalendarLine size={12} />
                Needed by: {fmt(request.receivedDate)}
              </p>
            )}
          </div>

          {/* Appointment form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase mb-1.5">
                Your Available Date & Time *
              </label>
              <input
                type="datetime-local"
                value={date}
                min={minDate}
                onChange={(e) => setDate(e.target.value)}
                required
                className="w-full px-3 py-2.5 rounded-xl border border-slate-200 focus:border-primary outline-none text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase mb-2">
                Donation Type
              </label>
              <div className="grid grid-cols-2 gap-3">
                {[
                  { value: 'blood', label: 'Blood', sub: '450 ml · 56-day wait' },
                  { value: 'plasma', label: 'Plasma', sub: '600 ml · 7-day wait' },
                ].map(({ value, label, sub }) => (
                  <button
                    key={value}
                    type="button"
                    onClick={() => setDonationType(value)}
                    className={`p-3 rounded-xl border-2 text-left transition ${
                      donationType === value
                        ? value === 'blood'
                          ? 'border-red-500 bg-red-50'
                          : 'border-purple-500 bg-purple-50'
                        : 'border-slate-200 hover:border-slate-300'
                    }`}
                  >
                    <p
                      className={`text-sm font-bold ${
                        donationType === value
                          ? value === 'blood'
                            ? 'text-red-600'
                            : 'text-purple-600'
                          : 'text-slate-700'
                      }`}
                    >
                      {label}
                    </p>
                    <p className="text-[10px] text-slate-400">{sub}</p>
                  </button>
                ))}
              </div>
            </div>

            <div className="bg-blue-50 border border-blue-100 rounded-xl p-3 flex items-start gap-2">
              <RiInformationLine size={15} className="text-blue-500 flex-shrink-0 mt-0.5" />
              <p className="text-xs text-blue-700">
                Your appointment will be visible in your{' '}
                <strong>Appointments</strong> page. The hospital (if any) will
                also be notified automatically.
              </p>
            </div>

            <div className="flex gap-3 pt-1">
              <button
                type="button"
                onClick={onClose}
                className="flex-1 py-2.5 rounded-xl font-bold text-sm bg-slate-100 hover:bg-slate-200 text-slate-700 transition"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isPending}
                className="flex-1 py-2.5 rounded-xl font-bold text-sm bg-red-600 hover:bg-red-700 text-white transition disabled:opacity-60 flex items-center justify-center gap-2"
              >
                {isPending ? (
                  'Processing...'
                ) : (
                  <>
                    <RiCheckLine size={16} /> Confirm & Book
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
        <div className="h-4" />
      </div>
    </div>
  )
}

/* ── Request card ───────────────────────────────────────────────────── */
const RequestCard = ({ r, isEligible, onDonate, userLocation }) => {
  const fromHospital = !!r.hospitalId
  const requesterName = fromHospital
    ? r.hospitalId?.name
    : r.userId
    ? `${r.userId.firstName} ${r.userId.lastName}`
    : 'Anonymous'
    
  const distance = r.distanceKm != null
    ? r.distanceKm
    : calculateDistance(userLocation, r.location?.coordinates)

  return (
    <div
      className={`bg-white rounded-xl shadow-sm border-l-4 hover:shadow-md transition-all ${
        r.isUrgent ? 'border-red-500' : 'border-blue-400'
      }`}
    >
      {/* Card header */}
      <div className="p-5">
        <div className="flex items-start justify-between gap-3 mb-4">
          <div className="flex items-center gap-2 flex-wrap">
            <BloodTypeBadge type={r.bloodType} />
            {r.isUrgent && (
              <span className="flex items-center gap-1 text-xs font-black text-red-600 bg-red-50 px-2 py-1 rounded-full animate-pulse">
                <RiAlertLine size={12} /> EMERGENCY
              </span>
            )}
          </div>
          <span
            className={`text-xs font-bold px-2 py-1 rounded-full flex-shrink-0 ${
              r.status === 'Pending'
                ? 'bg-yellow-50 text-yellow-700'
                : 'bg-blue-50 text-blue-700'
            }`}
          >
            {r.status}
          </span>
        </div>

        {/* Who submitted */}
        <div className="flex items-center gap-2 mb-3">
          <div
            className={`w-8 h-8 rounded-lg flex items-center justify-center ${
              fromHospital ? 'bg-blue-100' : 'bg-slate-100'
            }`}
          >
            {fromHospital ? (
              <RiHospitalLine size={16} className="text-blue-600" />
            ) : (
              <RiUserLine size={16} className="text-slate-500" />
            )}
          </div>
          <div>
            <p className="text-sm font-bold text-slate-800">{requesterName}</p>
            <p className="text-[10px] text-slate-400 uppercase font-semibold tracking-wide">
              {fromHospital ? 'Hospital Request' : 'Patient Request'}
            </p>
          </div>
        </div>

        {/* Details grid */}
        <div className="space-y-1.5 text-xs text-slate-500">
          {r.location?.address && (
            <div className="flex items-center gap-2">
              <RiMapPinLine size={13} className="flex-shrink-0 text-primary" />
              <span className="truncate">
                {r.location.address}
                {distance !== null && (
                  <span className="ml-2 text-[10px] font-bold text-slate-500 bg-slate-100 px-1.5 py-0.5 rounded-md">
                    {distance < 1 ? '< 1 km away' : `${distance.toFixed(1)} km away`}
                  </span>
                )}
              </span>
            </div>
          )}
          {r.receivedDate && (
            <div className="flex items-center gap-2">
              <RiCalendarLine size={13} className="flex-shrink-0" />
              <span>
                Needed by:{' '}
                <strong className="text-slate-700">{fmt(r.receivedDate)}</strong>
              </span>
            </div>
          )}
          {r.patientName && (
            <div className="flex items-center gap-2">
              <RiUserLine size={13} className="flex-shrink-0" />
              <span>Patient: <strong className="text-slate-700">{r.patientName}</strong></span>
            </div>
          )}
          <div className="flex items-center gap-2">
            <RiTimeLine size={13} className="flex-shrink-0" />
            <span>Posted {fmt(r.createdAt)}</span>
          </div>
        </div>

        {/* Notes */}
        {r.notes && (
          <div className="mt-3 bg-slate-50 rounded-lg p-2.5 flex items-start gap-1.5">
            <RiStickyNoteLine size={13} className="text-slate-400 flex-shrink-0 mt-0.5" />
            <p className="text-xs text-slate-600 leading-relaxed">{r.notes}</p>
          </div>
        )}

        {/* Contact info */}
        {(r.userId || r.hospitalId) && (
          <div
            className={`mt-3 rounded-xl p-3 space-y-1.5 ${
              r.isUrgent ? 'bg-red-50 border border-red-100' : 'bg-slate-50'
            }`}
          >
            {(r.hospitalId?.phone || r.userId?.phone) && (
              <a
                href={`tel:${r.hospitalId ? r.hospitalId.phone : r.userId.phone}`}
                className="flex items-center gap-2 text-xs font-semibold text-blue-600 hover:underline"
              >
                <RiPhoneLine size={13} />
                {r.hospitalId ? r.hospitalId.phone : r.userId.phone}
              </a>
            )}
            {(r.hospitalId?.email || r.userId?.email) && (
              <a
                href={`mailto:${r.hospitalId ? r.hospitalId.email : r.userId.email}`}
                className="flex items-center gap-2 text-xs font-semibold text-blue-600 hover:underline"
              >
                <RiMailLine size={13} />
                {r.hospitalId ? r.hospitalId.email : r.userId.email}
              </a>
            )}
          </div>
        )}
      </div>

      {/* Action */}
      <div className="border-t border-slate-100 px-5 py-3">
        {r.status === 'Pending' && (
          isEligible ? (
            <button
              onClick={() => onDonate(r)}
              className="w-full flex items-center justify-center gap-2 bg-red-600 text-white text-sm font-bold py-2.5 rounded-xl hover:bg-red-700 active:scale-95 transition"
            >
              <RiHeartLine size={15} /> I Can Donate
            </button>
          ) : isEligible === false ? (
            <Link
              to="/eligibility"
              className="w-full flex items-center justify-center gap-2 bg-slate-100 text-slate-500 text-xs font-bold py-2.5 rounded-xl hover:bg-slate-200 transition"
            >
              Check eligibility to donate
            </Link>
          ) : (
            <Link
              to="/medical-record"
              className="w-full flex items-center justify-center gap-2 bg-amber-50 text-amber-700 text-xs font-bold py-2.5 rounded-xl hover:bg-amber-100 transition border border-amber-200"
            >
              Complete medical record to donate
            </Link>
          )
        )}
        {r.status !== 'Pending' && (
          <p className="text-center text-xs text-slate-400 font-semibold py-1">
            {r.status === 'Matched' ? '✓ A donor has been matched' : r.status}
          </p>
        )}
      </div>
    </div>
  )
}

/* ── Main page ──────────────────────────────────────────────────────── */
const BloodBoardPage = () => {
  const user = useAuthStore((s) => s.user)
  const [filter, setFilter] = useState('All')
  const [urgentOnly, setUrgentOnly] = useState(false)
  const [donateTarget, setDonateTarget] = useState(null) // request to donate to
  const [radius, setRadius] = useState(30)
  const [debouncedRadius, setDebouncedRadius] = useState(30)

  useEffect(() => {
    const t = setTimeout(() => setDebouncedRadius(radius), 500)
    return () => clearTimeout(t)
  }, [radius])

  const coords = user?.location?.coordinates // GeoJSON [lng, lat]
  const userLng = coords?.[0]
  const userLat = coords?.[1]
  const hasLocation = userLat && userLng && userLat !== 0 && userLng !== 0
  const boardParams = hasLocation ? { lat: userLat, lng: userLng, radius: debouncedRadius } : {}

  const { data, isLoading, isFetching } = useQuery({
    queryKey: ['blood-board', userLat, userLng, debouncedRadius],
    queryFn: () => getBloodBoard(boardParams),
    refetchInterval: 30000,
    placeholderData: keepPreviousData,
  })
  const { data: eligData } = useQuery({
    queryKey: ['eligibility'],
    queryFn: getEligibility,
    retry: false,
  })

  const elig = eligData?.data || eligData
  // null = no record, true = eligible, false = not eligible
  const isEligible = elig ? (elig.blood?.eligible ?? false) : null

  const all = Array.isArray(data?.data)
    ? data.data
    : Array.isArray(data)
    ? data
    : []

  const requests = all.filter((r) => {
    if (urgentOnly && !r.isUrgent) return false
    if (filter !== 'All' && r.bloodType !== filter) return false
    return true
  })

  if (isLoading) return <LoadingSpinner fullPage />

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-black text-slate-800">Blood Board</h1>
        <p className="text-slate-400 text-sm mt-1">
          Live blood requests from patients and hospitals. Accept to donate and
          book your appointment in one step.
        </p>
      </div>

      {/* Eligibility banner */}
      {isEligible === true && (
        <div className="rounded-xl p-4 flex items-center justify-between gap-3 bg-green-50 border border-green-200">
          <div className="flex items-center gap-2">
            <RiHeartLine size={18} className="text-green-600" />
            <span className="text-sm font-bold text-green-700">
              You are eligible to donate — respond to a request below.
            </span>
          </div>
          <Link
            to="/eligibility"
            className="text-xs font-bold text-slate-500 hover:underline flex-shrink-0"
          >
            View details
          </Link>
        </div>
      )}
      {isEligible === false && (
        <div className="rounded-xl p-4 flex items-center justify-between gap-3 bg-amber-50 border border-amber-200">
          <div className="flex items-center gap-2">
            <RiInformationLine size={18} className="text-amber-500" />
            <span className="text-sm font-bold text-amber-700">
              You are not currently eligible to donate.
            </span>
          </div>
          <Link
            to="/eligibility"
            className="text-xs font-bold text-amber-600 hover:underline flex-shrink-0"
          >
            View eligibility
          </Link>
        </div>
      )}
      {isEligible === null && (
        <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 flex items-center justify-between gap-3">
          <span className="text-sm font-bold text-blue-700">
            Complete your medical record to see if you can donate.
          </span>
          <Link
            to="/medical-record"
            className="text-xs font-bold text-blue-600 hover:underline flex-shrink-0"
          >
            Set up record
          </Link>
        </div>
      )}

      {/* Filters */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex flex-wrap gap-2">
            {BLOOD_TYPES.map((t) => (
              <button
                key={t}
                onClick={() => setFilter(t)}
                className={`px-3 py-1.5 rounded-full text-xs font-bold transition ${
                  filter === t
                    ? 'bg-red-600 text-white'
                    : 'bg-white border border-slate-200 text-slate-600 hover:border-red-300'
                }`}
              >
                {t}
              </button>
            ))}
          </div>
          <button
            onClick={() => setUrgentOnly(!urgentOnly)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold transition border ${
              urgentOnly
                ? 'bg-red-600 text-white border-red-600'
                : 'bg-white border-slate-200 text-slate-600 hover:border-red-300'
            }`}
          >
            <RiAlertLine size={12} /> Urgent Only
          </button>
        </div>

        {hasLocation && (
          <div className="bg-white border border-slate-200 rounded-xl px-4 py-3 flex items-center gap-4">
            <RiMapPinLine size={15} className="text-red-500 flex-shrink-0" />
            <div className="flex-1">
              <div className="flex items-center justify-between mb-1">
                <label className="text-xs font-bold text-slate-600">Search Radius</label>
                <span className="text-xs font-black text-red-600 bg-red-50 px-2 py-0.5 rounded-full flex items-center gap-1.5">
                  {radius} km {radius <= 30 ? '· Emergency default' : '· Extended'}
                  {isFetching && (
                    <span className="w-2.5 h-2.5 border-2 border-red-500 border-t-transparent rounded-full animate-spin inline-block" />
                  )}
                </span>
              </div>
              <input
                type="range"
                min={5}
                max={100}
                step={5}
                value={radius}
                onChange={(e) => setRadius(Number(e.target.value))}
                className="w-full accent-red-600 h-1.5"
              />
              <div className="flex justify-between text-[10px] text-slate-400 mt-1">
                <span>5 km</span><span>100 km</span>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Cards */}
      {requests.length === 0 ? (
        <EmptyState
          icon={RiDropLine}
          title="No requests found"
          message="No active blood requests match your filters."
        />
      ) : (
        <div className="grid md:grid-cols-2 gap-4">
          {requests.map((r) => (
            <RequestCard
              key={r._id}
              r={r}
              isEligible={isEligible}
              onDonate={setDonateTarget}
              userLocation={user?.location?.coordinates}
            />
          ))}
        </div>
      )}

      {/* Donate modal */}
      {donateTarget && (
        <DonateModal
          request={donateTarget}
          onClose={() => setDonateTarget(null)}
          onSuccess={() => setDonateTarget(null)}
        />
      )}
    </div>
  )
}

export default BloodBoardPage
