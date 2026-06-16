import { useState, useEffect } from 'react'
import { useQuery } from '@tanstack/react-query'
import { getAllAlerts } from '../../api/admin.api'
import LoadingSpinner from '../../components/shared/LoadingSpinner.jsx'
import StatusBadge from '../../components/shared/StatusBadge.jsx'
import BloodTypeBadge from '../../components/shared/BloodTypeBadge.jsx'
import MapDisplay from '../../components/shared/MapDisplay.jsx'
import Pagination from '../../components/shared/Pagination.jsx'
import { RiMapPinLine } from 'react-icons/ri'

const AdminAlertsPage = () => {
  const [statusFilter, setStatusFilter] = useState('')
  const [expanded, setExpanded] = useState(null)
  const [page, setPage] = useState(1)
  const PER_PAGE = 10

  const { data, isLoading } = useQuery({ queryKey: ['admin-alerts'], queryFn: getAllAlerts })
  const all = Array.isArray(data?.data) ? data.data : []
  const alerts = statusFilter ? all.filter(a => a.status === statusFilter) : all

  useEffect(() => {
    setPage(1)
  }, [statusFilter])

  const totalPages = Math.ceil(alerts.length / PER_PAGE)
  const paginated = alerts.slice((page - 1) * PER_PAGE, page * PER_PAGE)

  if (isLoading) return <LoadingSpinner fullPage />

  return (
    <div className="space-y-5">
      <h1 className="text-2xl font-black text-gray-900">Emergency Alerts</h1>

      <div className="flex gap-2">
        {['','Active','Resolved'].map(s => (
          <button key={s} onClick={() => setStatusFilter(s)}
            className={`px-3 py-1.5 rounded-full text-xs font-bold transition ${statusFilter === s ? 'bg-violet-700 text-white' : 'bg-gray-100 text-gray-500 hover:bg-gray-200'}`}>
            {s || 'All'}
          </button>
        ))}
      </div>

      <div className="space-y-3">
        {paginated.map(a => (
          <div key={a._id} className="bg-gray-100 rounded-xl overflow-hidden">
            <div className="px-5 py-4 flex items-center justify-between cursor-pointer" onClick={() => setExpanded(expanded === a._id ? null : a._id)}>
              <div className="flex items-center gap-4">
                <StatusBadge status={a.status} />
                {a.bloodType && <BloodTypeBadge type={a.bloodType} />}
                <span className="text-gray-900 font-semibold text-sm">{a.requiredBags} bags needed</span>
                <span className="text-gray-400 text-xs">{a.radiusKm}km radius</span>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-gray-400 text-xs">{new Date(a.createdAt).toLocaleDateString()}</span>
                <RiMapPinLine size={16} className="text-gray-400" />
              </div>
            </div>
            {expanded === a._id && a.location?.coordinates && (
              <div className="px-5 pb-4">
                <MapDisplay coordinates={a.location.coordinates} address={a.location.address} height="180px" />
              </div>
            )}
          </div>
        ))}
        {alerts.length === 0 && <p className="text-center text-gray-300 text-sm py-8">No alerts found</p>}
      </div>

      <Pagination page={page} totalPages={totalPages} onPageChange={setPage} theme="admin" />
    </div>
  )
}

export default AdminAlertsPage

