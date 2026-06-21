import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import { getBloodBoard } from '../../api/user.api'
import { RiAlertLine, RiArrowRightLine, RiMapPinLine } from 'react-icons/ri'
import BloodTypeBadge from './BloodTypeBadge.jsx'
import useAuthStore from '../../store/authStore'

/**
 * Displays active urgent blood requests on the homepage.
 * Auto-refreshes every 30 seconds.
 */
const UrgentBanner = () => {
  const user = useAuthStore((s) => s.user)

  const coords = user?.location?.coordinates // GeoJSON [lng, lat]
  const userLng = coords?.[0]
  const userLat = coords?.[1]
  const hasLocation = userLat && userLng && userLat !== 0 && userLng !== 0

  const bannerParams = {
    isUrgent: true,
    status: 'Pending',
    ...(hasLocation && { lat: userLat, lng: userLng, radius: 50 }),
  }

  const { data } = useQuery({
    queryKey: ['urgent-requests', userLat, userLng],
    queryFn: () => getBloodBoard(bannerParams),
    refetchInterval: 30_000,
  })

  const urgentRequests = (Array.isArray(data?.data) ? data.data : []).filter(
    (r) => r.isUrgent
  )

  if (urgentRequests.length === 0) return null

  return (
    <div className="space-y-2">
      <div className="flex items-center gap-2 text-red-600 font-bold text-sm">
        <RiAlertLine size={16} />
        <span>Urgent Blood Requests Nearby</span>
      </div>

      {urgentRequests.slice(0, 3).map((request) => (
        <div
          key={request._id}
          className="flex items-center gap-3 bg-red-50 border border-red-200 rounded-xl px-4 py-3"
        >
          <RiAlertLine size={18} className="text-red-500 flex-shrink-0" />

          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <BloodTypeBadge type={request.bloodType} />
              <span className="text-sm font-semibold text-slate-700 truncate">
                {request.hospitalId?.name || request.userId?.firstName || 'Nearby'}
              </span>
            </div>
            {request.location?.address && (
              <div className="flex items-center gap-1 text-xs text-slate-500 mt-0.5">
                <RiMapPinLine size={11} />
                <span className="truncate">{request.location.address}</span>
                {request.distanceKm != null && (
                  <span className="ml-1 text-[10px] font-bold text-slate-500 bg-slate-200 px-1.5 py-0.5 rounded-md flex-shrink-0">
                    {request.distanceKm < 1 ? '< 1 km away' : `${request.distanceKm.toFixed(1)} km away`}
                  </span>
                )}
              </div>
            )}
          </div>

          <Link
            to="/blood-board"
            className="flex items-center gap-1 text-xs font-bold text-red-600 hover:text-red-700 flex-shrink-0"
          >
            View <RiArrowRightLine size={13} />
          </Link>
        </div>
      ))}
    </div>
  )
}

export default UrgentBanner
