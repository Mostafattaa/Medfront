import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { getAllAppointments } from '../../api/admin.api'
import LoadingSpinner from '../../components/shared/LoadingSpinner.jsx'
import StatusBadge from '../../components/shared/StatusBadge.jsx'

const AdminAppointmentsPage = () => {
  const [statusFilter, setStatusFilter] = useState('')
  const { data, isLoading } = useQuery({ queryKey: ['admin-appointments'], queryFn: getAllAppointments })
  const all = data?.data?.data?.appointments || []
  const appointments = statusFilter ? all.filter(a => a.status === statusFilter) : all

  if (isLoading) return <LoadingSpinner fullPage />

  return (
    <div className="space-y-5">
      <h1 className="text-2xl font-black text-gray-900">Appointments</h1>

      <div className="flex gap-2">
        {['','Scheduled','Completed','Cancelled'].map(s => (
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
              {['ID','Date','Notes','Status'].map(h => (
                <th key={h} className="px-4 py-3 text-left text-xs font-black text-gray-400 uppercase">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {appointments.map(a => (
              <tr key={a._id} className="hover:bg-gray-50 transition">
                <td className="px-4 py-3 text-xs text-gray-400 font-mono">#{a.appointmentId}</td>
                <td className="px-4 py-3 text-gray-700 text-xs">{new Date(a.date).toLocaleDateString('en-EG', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })}</td>
                <td className="px-4 py-3 text-gray-500 text-xs max-w-[200px] truncate">{a.notes || '—'}</td>
                <td className="px-4 py-3"><StatusBadge status={a.status} /></td>
              </tr>
            ))}
          </tbody>
        </table>
        {appointments.length === 0 && <p className="text-center text-gray-300 text-sm py-8">No appointments found</p>}
      </div>
    </div>
  )
}

export default AdminAppointmentsPage
