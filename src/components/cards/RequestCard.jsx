import { RiMapPinLine, RiCalendarLine, RiAlertLine, RiLinksLine, RiEditLine } from 'react-icons/ri'
import { Link } from 'react-router-dom'
import BloodTypeBadge from '../shared/BloodTypeBadge.jsx'
import StatusBadge from '../shared/StatusBadge.jsx'
import DonationTypeBadge from '../shared/DonationTypeBadge.jsx'

const RequestCard = ({ request, type = 'donation', onCancel, onRespond }) => {
  const date = new Date(request.date || request.receivedDate).toLocaleDateString('en-EG', { day: 'numeric', month: 'short', year: 'numeric' })
  const canCancel = request.status === 'Pending'
  const canRespond = type === 'donation' && request.status === 'Matched'

  return (
    <div className={`bg-white rounded-xl p-5 shadow-sm border-l-4 hover:-translate-y-0.5 hover:shadow-md transition-all ${type === 'plasma' ? 'border-[#8a30b0]' : 'border-[#b7131a]'}`}>
      <div className="flex items-start justify-between gap-3 mb-4">
        <div className="flex items-center gap-3">
          <BloodTypeBadge type={request.bloodType} />
          <DonationTypeBadge type={type === 'plasma' ? 'plasma' : 'blood'} />
          {request.isUrgent && (
            <span className="flex items-center gap-1 text-xs font-bold text-red-600 bg-red-50 px-2 py-0.5 rounded-full">
              <RiAlertLine size={12} /> URGENT
            </span>
          )}
        </div>
        <StatusBadge status={request.status} />
      </div>

      <div className="space-y-1.5 mb-4">
        <div className="flex items-center gap-2 text-xs text-slate-500">
          <RiCalendarLine size={13} /> {date}
        </div>
        {request.location?.address && (
          <div className="flex items-center gap-2 text-xs text-slate-500">
            <RiMapPinLine size={13} /> {request.location.address}
          </div>
        )}
        {request.blockchainTxHash && (
          <div className="flex items-center gap-2 text-xs text-slate-400 font-mono">
            <RiLinksLine size={13} /> {request.blockchainTxHash.slice(0, 20)}...
          </div>
        )}
      </div>

      <div className="flex flex-wrap sm:flex-nowrap gap-2">
        {canRespond && (
          <button onClick={() => onRespond?.(request._id, 'accept')}
            className="flex-1 w-full sm:w-auto py-2 bg-green-600 text-white text-xs font-bold rounded-lg hover:bg-green-700 transition">
            Accept
          </button>
        )}
        {canRespond && (
          <button onClick={() => onRespond?.(request._id, 'reject')}
            className="flex-1 w-full sm:w-auto py-2 bg-slate-100 text-slate-600 text-xs font-bold rounded-lg hover:bg-slate-200 transition">
            Decline
          </button>
        )}
        {canCancel && (
          <div className="flex flex-wrap sm:flex-nowrap gap-2 w-full">
            <Link to={`/requests/${type === 'donation' ? 'donate' : 'receive'}/${request._id}`}
              className="flex-1 w-full sm:w-auto justify-center py-2 px-3 bg-slate-50 border border-slate-200 text-slate-500 text-xs font-black rounded-lg hover:bg-white transition flex items-center gap-1">
              <RiEditLine size={13} /> Edit
            </Link>
            <button onClick={() => onCancel?.(request._id)}
              className="flex-1 w-full sm:w-auto py-2 px-3 border border-slate-200 text-slate-500 text-xs font-bold rounded-lg hover:bg-slate-50 transition">
              Cancel
            </button>
          </div>
        )}
      </div>
    </div>
  )
}

export default RequestCard
