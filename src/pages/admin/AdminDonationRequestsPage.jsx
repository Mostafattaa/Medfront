import { useState, useEffect } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { getAllDonationRequests, updateDonationRequest } from '../../api/admin.api'
import LoadingSpinner from '../../components/shared/LoadingSpinner.jsx'
import BloodTypeBadge from '../../components/shared/BloodTypeBadge.jsx'
import StatusBadge from '../../components/shared/StatusBadge.jsx'
import Pagination from '../../components/shared/Pagination.jsx'
import { RiAlertLine, RiGlobalLine, RiSearchLine } from 'react-icons/ri'
import toast from 'react-hot-toast'
import { formatDate } from '../../utils/dateUtils'

const STATUSES = ['Pending', 'Matched', 'Approved', 'Completed', 'Cancelled', 'Rejected']

const AdminDonationRequestsPage = () => {
  const [statusFilter, setStatusFilter] = useState('')
  const [page, setPage] = useState(1)
  const PER_PAGE = 10
  const qc = useQueryClient()

  const { data, isLoading } = useQuery({
    queryKey: ['admin-donation-requests'],
    queryFn: getAllDonationRequests,
  })

  const all = data?.data?.data?.requests || []
  const filtered = statusFilter ? all.filter(r => r.status === statusFilter) : all

  useEffect(() => {
    setPage(1)
  }, [statusFilter])

  const totalPages = Math.ceil(filtered.length / PER_PAGE)
  const paginated = filtered.slice((page - 1) * PER_PAGE, page * PER_PAGE)

  const updateMut = useMutation({
    mutationFn: ({ id, status }) => updateDonationRequest(id, { status }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['admin-donation-requests'] })
      qc.invalidateQueries({ queryKey: ['admin-stats'] })
      toast.success('Status updated successfully')
    },
    onError: () => toast.error('Platform override failed'),
  })

  if (isLoading) return <LoadingSpinner fullPage />

  const totalCount    = all.length
  const pendingCount  = all.filter(r => r.status === 'Pending').length
  const approvedCount = all.filter(r => r.status === 'Approved').length
  const completedCount= all.filter(r => r.status === 'Completed').length
  const urgentCount   = all.filter(r => r.isUrgent).length

  return (
    <div className="space-y-8 pb-20 max-w-[1400px] mx-auto animate-fadeIn">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <h1 className="text-3xl font-black text-slate-900 tracking-tighter">Donation Oversight</h1>
          <p className="text-slate-500 font-medium mt-1">Global management of all blood and plasma contributions across the platform.</p>
        </div>
        <div className="hidden md:flex items-center gap-2 text-slate-400 bg-slate-50 px-4 py-2 rounded-2xl border border-slate-100">
          <RiGlobalLine size={18} />
          <span className="text-[10px] font-black uppercase tracking-widest">Platform Wide</span>
        </div>
      </div>

      {/* Stats Summary */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-4">
        {[
          { label: 'Total',     value: totalCount,     color: 'text-slate-700',  bg: 'bg-slate-50',   border: 'border-slate-100' },
          { label: 'Pending',   value: pendingCount,   color: 'text-yellow-600', bg: 'bg-yellow-50',  border: 'border-yellow-100' },
          { label: 'Approved',  value: approvedCount,  color: 'text-green-600',  bg: 'bg-green-50',   border: 'border-green-100' },
          { label: 'Completed', value: completedCount, color: 'text-teal-600',   bg: 'bg-teal-50',    border: 'border-teal-100' },
          { label: 'Urgent',    value: urgentCount,    color: 'text-red-600',    bg: 'bg-red-50',     border: 'border-red-100' },
        ].map(({ label, value, color, bg, border }) => (
          <div key={label} className={`${bg} border ${border} rounded-2xl p-4 text-center`}>
            <p className={`text-3xl font-black ${color} tracking-tight`}>{value}</p>
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mt-1">{label}</p>
          </div>
        ))}
      </div>

      {/* Filter Bar */}
      <div className="flex flex-wrap items-center gap-3 bg-white p-4 rounded-3xl border border-slate-100 shadow-sm">
        <div className="flex items-center gap-2 px-3 text-slate-400 border-r border-slate-100 mr-2">
          <RiSearchLine size={18} />
          <span className="text-[10px] font-normal uppercase tracking-widest text-slate-400">Filters</span>
        </div>
        {['', ...STATUSES].map(s => (
          <button
            key={s}
            onClick={() => setStatusFilter(s)}
            className={`px-4 py-2 rounded-xl text-[10px] font-normal uppercase tracking-widest transition-all ${
              statusFilter === s
                ? 'bg-red-600 text-white ring-4 ring-red-50'
                : 'bg-slate-50 text-slate-500 hover:bg-slate-100 hover:text-slate-900'
            }`}
          >
            {s || 'Show All'}
          </button>
        ))}
      </div>

      {/* Pagination — above table */}
      <Pagination page={page} totalPages={totalPages} onPageChange={setPage} theme="admin" />

      <div className="bg-white rounded-[2rem] border border-slate-100 shadow-[0_8px_30px_rgb(0,0,0,0.02)] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-slate-50/50 border-b border-slate-50">
                {['Registry ID', 'Contributor', 'Blood Type', 'Date Generated', 'Urgency', 'Status', 'Admin Override'].map(h => (
                  <th key={h} className="px-6 py-5 text-left text-[10px] font-normal text-slate-400 uppercase tracking-widest whitespace-nowrap">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {paginated.map(r => (
                <tr key={r._id} className="hover:bg-slate-50/50 transition">
                  <td className="px-6 py-5 text-xs text-slate-400 font-mono font-medium tracking-tighter whitespace-nowrap">#{r.requestId}</td>
                  <td className="px-6 py-5">
                    <div className="flex flex-col">
                      <span className="font-semibold text-slate-700">{r.userId?.firstName} {r.userId?.lastName}</span>
                      <span className="text-[10px] text-slate-400 font-medium">{r.userId?.email}</span>
                    </div>
                  </td>
                  <td className="px-6 py-5"><BloodTypeBadge type={r.bloodType} /></td>
                  <td className="px-6 py-5 text-slate-500 font-medium text-xs whitespace-nowrap">{formatDate(r.createdAt)}</td>
                  <td className="px-6 py-5">
                    {r.isUrgent ? (
                      <span className="inline-flex items-center gap-1.5 text-[10px] font-bold text-red-600 bg-red-50 px-3 py-1.5 rounded-full uppercase tracking-widest">
                        <RiAlertLine size={14} /> Urgent
                      </span>
                    ) : (
                      <span className="text-[10px] text-slate-300 font-medium uppercase tracking-widest">Standard</span>
                    )}
                  </td>
                  <td className="px-6 py-5"><StatusBadge status={r.status} /></td>
                  <td className="px-6 py-5">
                    <select
                      value={r.status}
                      onChange={e => updateMut.mutate({ id: r._id, status: e.target.value })}
                      disabled={updateMut.isPending}
                      className="bg-slate-50 border border-slate-200 text-slate-600 text-[10px] font-bold uppercase tracking-widest rounded-xl px-4 py-2 outline-none focus:ring-2 focus:ring-red-100 transition-all cursor-pointer hover:bg-slate-100"
                    >
                      {STATUSES.map(s => <option key={s} value={s} className="bg-white">{s}</option>)}
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {filtered.length === 0 && (
          <div className="py-20 text-center flex flex-col items-center justify-center">
            <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mb-4">
              <RiSearchLine size={32} className="text-slate-200" />
            </div>
            <p className="text-slate-400 font-medium text-lg tracking-tight">No requests found</p>
            <p className="text-slate-300 text-sm mt-1">Adjust your filters to see more results.</p>
          </div>
        )}
      </div>

    </div>
  )
}

export default AdminDonationRequestsPage
