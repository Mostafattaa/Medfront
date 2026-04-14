import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { getAllReceiveRequests } from '../../api/admin.api'
import LoadingSpinner from '../../components/shared/LoadingSpinner.jsx'
import BloodTypeBadge from '../../components/shared/BloodTypeBadge.jsx'
import StatusBadge from '../../components/shared/StatusBadge.jsx'
import { RiAlertLine } from 'react-icons/ri'

const AdminReceiveRequestsPage = () => {
  const [statusFilter, setStatusFilter] = useState('')
  const { data, isLoading } = useQuery({ queryKey: ['admin-receive-requests'], queryFn: getAllReceiveRequests })
  const all = Array.isArray(data?.data) ? data.data : []
  const requests = statusFilter ? all.filter(r => r.status === statusFilter) : all

  if (isLoading) return <LoadingSpinner fullPage />

  return (
    <div className="space-y-5">
      <h1 className="text-2xl font-black text-gray-900">Receive Requests</h1>

      <div className="flex flex-wrap gap-2">
        {['','Pending','Matched','Approved','Completed','Cancelled'].map(s => (
          <button key={s} onClick={() => setStatusFilter(s)}
            className={`px-3 py-1.5 rounded-full text-xs font-bold transition ${statusFilter === s ? 'bg-violet-700 text-white' : 'bg-gray-100 text-gray-500 hover:bg-gray-200'}`}>
            {s || 'All'}
          </button>
        ))}
      </div>

      <div className="bg-gray-100 rounded-xl overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-gray-200">
              {['ID','Blood Type','Date Needed','Urgent','Status'].map(h => (
                <th key={h} className="px-4 py-3 text-left text-xs font-black text-gray-400 uppercase">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {requests.map(r => (
              <tr key={r._id} className="hover:bg-gray-50 transition">
                <td className="px-4 py-3 text-xs text-gray-400 font-mono">#{r.receiveId}</td>
                <td className="px-4 py-3"><BloodTypeBadge type={r.bloodType} /></td>
                <td className="px-4 py-3 text-gray-500 text-xs">{new Date(r.receivedDate).toLocaleDateString()}</td>
                <td className="px-4 py-3">
                  {r.isUrgent && <span className="flex items-center gap-1 text-xs font-bold text-red-300"><RiAlertLine size={12} /> Urgent</span>}
                </td>
                <td className="px-4 py-3"><StatusBadge status={r.status} /></td>
              </tr>
            ))}
          </tbody>
        </table>
        {requests.length === 0 && <p className="text-center text-gray-300 text-sm py-8">No requests found</p>}
      </div>
    </div>
  )
}

export default AdminReceiveRequestsPage
