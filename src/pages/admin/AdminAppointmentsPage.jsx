import { useState, useEffect } from 'react'
import { useQuery } from '@tanstack/react-query'
import { getAllAppointments } from '../../api/admin.api'
import LoadingSpinner from '../../components/shared/LoadingSpinner.jsx'
import StatusBadge from '../../components/shared/StatusBadge.jsx'
import Pagination from '../../components/shared/Pagination.jsx'

const AdminAppointmentsPage = () => {
  const [statusFilter, setStatusFilter] = useState('')
  const [page, setPage] = useState(1)
  const PER_PAGE = 10

  const { data, isLoading } = useQuery({ queryKey: ['admin-appointments'], queryFn: getAllAppointments })
  const all = data?.data?.data?.appointments || []
  const appointments = statusFilter ? all.filter(a => a.status === statusFilter) : all

  useEffect(() => {
    setPage(1)
  }, [statusFilter])

  const totalPages = Math.ceil(appointments.length / PER_PAGE)
  const paginated = appointments.slice((page - 1) * PER_PAGE, page * PER_PAGE)

  if (isLoading) return <LoadingSpinner fullPage />

  return (
    <div className="space-y-5 animate-fadeIn">
      <h1 className="mobile-title">Appointments</h1>

      <div className="flex flex-wrap gap-2">
        {['','Scheduled','Completed','Cancelled'].map(s => (
          <button key={s} onClick={() => setStatusFilter(s)}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition flex-1 sm:flex-none ${statusFilter === s ? 'bg-violet-700 text-white' : 'bg-gray-100 text-gray-500 hover:bg-gray-200'}`}>
            {s || 'All'}
          </button>
        ))}
      </div>

      <div className="bg-gray-100 rounded-xl overflow-hidden table-scroll shadow-inner">
        <table className="table-compact text-sm">
          <thead>
            <tr className="border-b border-gray-200">
              {['ID','Date','Notes','Status'].map(h => (
                <th key={h} className="table-cell-nowrap text-left text-xs font-black text-gray-400 uppercase tracking-wider">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {paginated.map(a => (
              <tr key={a._id} className="hover:bg-gray-50 transition">
                <td className="table-cell-nowrap text-xs text-gray-400 font-mono">#{a.appointmentId}</td>
                <td className="table-cell-nowrap text-gray-700 text-xs font-semibold">
                    <div className="flex flex-col">
                        <span>{new Date(a.date).toLocaleDateString('en-US', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'Africa/Cairo' })}</span>
                        <span className="text-[10px] text-gray-400 uppercase">{new Date(a.date).toLocaleDateString('en-US', { weekday: 'short', timeZone: 'Africa/Cairo' })}</span>
                    </div>
                </td>
                <td className="table-cell-nowrap text-gray-500 text-xs max-w-[200px] truncate">{a.notes || '—'}</td>
                <td className="table-cell-nowrap"><StatusBadge status={a.status} /></td>
              </tr>
            ))}
          </tbody>
        </table>
        {appointments.length === 0 && <p className="text-center text-gray-300 text-sm py-12">No appointments found</p>}
      </div>

      <Pagination page={page} totalPages={totalPages} onPageChange={setPage} theme="admin" />
    </div>
  )
}

export default AdminAppointmentsPage

