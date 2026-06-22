import { useState, useEffect } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { getAllHospitals, deleteHospital, verifyHospital, rejectHospital } from '../../api/admin.api'
import LoadingSpinner from '../../components/shared/LoadingSpinner.jsx'
import ConfirmDialog from '../../components/shared/ConfirmDialog.jsx'
import Pagination from '../../components/shared/Pagination.jsx'
import { RiSearchLine, RiDeleteBinLine, RiShieldCheckLine, RiCloseCircleLine, RiHospitalLine, RiCheckboxCircleLine, RiTimeLine, RiDropLine } from 'react-icons/ri'
import toast from 'react-hot-toast'

const AdminHospitalsPage = () => {
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState('all')
  const [confirm, setConfirm] = useState(null)
  const [rejectReason, setRejectReason] = useState(null)
  const [reasonText, setReasonText] = useState('')
  const [page, setPage] = useState(1)
  const PER_PAGE = 10
  const qc = useQueryClient()

  const { data, isLoading } = useQuery({ queryKey: ['admin-hospitals'], queryFn: getAllHospitals })
  const all = data?.data?.data?.hospitals || []

  const filtered = all.filter(h => {
    const matchSearch = !search || `${h.name} ${h.email}`.toLowerCase().includes(search.toLowerCase())
    const matchFilter = filter === 'all' || (filter === 'verified' && h.isVerified) || (filter === 'unverified' && !h.isVerified)
    return matchSearch && matchFilter
  })

  useEffect(() => { setPage(1) }, [search, filter])

  const totalPages = Math.ceil(filtered.length / PER_PAGE)
  const paginated = filtered.slice((page - 1) * PER_PAGE, page * PER_PAGE)

  const totalHospitals    = all.length
  const verifiedHospitals = all.filter(h => h.isVerified).length
  const pendingHospitals  = all.filter(h => !h.isVerified).length
  const withBloodBank     = all.filter(h => h.hasBloodBank === 'Yes').length

  const verifyMut = useMutation({
    mutationFn: verifyHospital,
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['admin-hospitals'] }); toast.success('Hospital verified') },
    onError: () => toast.error('Failed'),
  })

  const rejectMut = useMutation({
    mutationFn: ({ id, reason }) => rejectHospital(id, reason),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['admin-hospitals'] })
      toast.success('Hospital rejected and notified')
      setRejectReason(null)
    },
    onError: (e) => toast.error(e.response?.data?.message || 'Rejection failed'),
  })

  const deleteMut = useMutation({
    mutationFn: deleteHospital,
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['admin-hospitals'] }); toast.success('Hospital deleted') },
    onError: () => toast.error('Delete failed'),
  })

  if (isLoading) return <LoadingSpinner fullPage />

  return (
    <div className="space-y-5 animate-fadeIn">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-black text-slate-900 tracking-tighter">Hospitals</h1>
        <p className="text-slate-500 text-sm mt-1">Manage and verify hospital accounts across the platform.</p>
      </div>

      {/* Stats Summary */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          { label: 'Total Hospitals', value: totalHospitals,    icon: RiHospitalLine,         color: 'text-violet-600', bg: 'bg-violet-50',  border: 'border-violet-100' },
          { label: 'Verified',        value: verifiedHospitals, icon: RiCheckboxCircleLine,   color: 'text-green-600',  bg: 'bg-green-50',   border: 'border-green-100'  },
          { label: 'Pending Review',  value: pendingHospitals,  icon: RiTimeLine,             color: 'text-amber-600',  bg: 'bg-amber-50',   border: 'border-amber-100'  },
          { label: 'Has Blood Bank',  value: withBloodBank,     icon: RiDropLine,             color: 'text-blue-600',   bg: 'bg-blue-50',    border: 'border-blue-100'   },
        ].map(({ label, value, icon: Icon, color, bg, border }) => (
          <div key={label} className={`${bg} border ${border} rounded-2xl p-4 flex items-center gap-3`}>
            <div className={`w-10 h-10 rounded-xl ${bg} border ${border} flex items-center justify-center flex-shrink-0`}>
              <Icon size={20} className={color} />
            </div>
            <div>
              <p className={`text-2xl font-black ${color} tracking-tight leading-none`}>{value}</p>
              <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mt-1">{label}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row flex-wrap gap-3 bg-white p-4 rounded-2xl border border-slate-100 shadow-sm">
        <div className="relative flex-1 min-w-48">
          <RiSearchLine className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search hospital..."
            className="w-full pl-9 pr-4 py-2.5 bg-gray-100 border border-gray-200 rounded-xl text-gray-900 placeholder:text-gray-400 outline-none text-sm focus:border-violet-400 transition" />
        </div>
        <div className="flex flex-wrap gap-2">
          {['all','verified','unverified'].map(f => (
            <button key={f} onClick={() => setFilter(f)}
              className={`px-4 py-2.5 rounded-xl text-sm font-bold transition capitalize flex-1 sm:flex-none ${filter === f ? 'bg-violet-700 text-white shadow-sm' : 'bg-gray-100 text-gray-500 hover:bg-gray-200'}`}>
              {f}
            </button>
          ))}
        </div>
      </div>

      {/* Pagination — above table */}
      <Pagination page={page} totalPages={totalPages} onPageChange={setPage} theme="admin" />

      {/* Table */}
      <div className="bg-white rounded-2xl overflow-hidden border border-slate-100 shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-slate-50/50 border-b border-slate-100">
                {['Name','Email','Address','Blood Bank','Status','Actions'].map(h => (
                  <th key={h} className="px-6 py-4 text-left text-[10px] font-black text-gray-400 uppercase tracking-wider whitespace-nowrap">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {paginated.map(h => (
                <tr key={h._id} className="hover:bg-gray-50/50 transition">
                  <td className="px-6 py-4 font-semibold text-gray-900 whitespace-nowrap">{h.name}</td>
                  <td className="px-6 py-4 text-gray-500 text-xs whitespace-nowrap">{h.email}</td>
                  <td className="px-6 py-4 text-gray-500 text-xs max-w-[200px] truncate">{h.address}</td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`text-xs font-bold px-2.5 py-1 rounded-full ${h.hasBloodBank === 'Yes' ? 'bg-blue-100 text-blue-700' : 'bg-gray-200 text-gray-400'}`}>
                      {h.hasBloodBank}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`text-xs font-bold px-2.5 py-1 rounded-full ${h.isVerified ? 'bg-green-100 text-green-600' : 'bg-yellow-100 text-yellow-600'}`}>
                      {h.isVerified ? 'Verified' : 'Pending'}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center gap-2">
                      {!h.isVerified && (
                        <>
                          <button onClick={() => verifyMut.mutate(h._id)}
                            className="p-1.5 rounded-lg hover:bg-gray-200 text-gray-400 hover:text-green-600 transition" title="Verify">
                            <RiShieldCheckLine size={16} />
                          </button>
                          <button onClick={() => setRejectReason({ id: h._id })}
                            className="p-1.5 rounded-lg hover:bg-gray-200 text-gray-400 hover:text-orange-500 transition" title="Reject">
                            <RiCloseCircleLine size={16} />
                          </button>
                        </>
                      )}
                      <button onClick={() => setConfirm(h._id)}
                        className="p-1.5 rounded-lg hover:bg-gray-200 text-gray-400 hover:text-red-500 transition">
                        <RiDeleteBinLine size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {filtered.length === 0 && <p className="text-center text-gray-300 text-sm py-12">No hospitals found</p>}
      </div>

      <ConfirmDialog
        open={!!confirm}
        message="Permanently delete this hospital?"
        onConfirm={() => { deleteMut.mutate(confirm); setConfirm(null) }}
        onCancel={() => setConfirm(null)}
        confirmLabel="Delete Hospital"
      />

      {/* Reject Modal */}
      {rejectReason && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl w-full max-w-md p-6">
            <h3 className="text-lg font-black text-slate-800 mb-2">Reject Hospital</h3>
            <p className="text-sm text-slate-500 mb-4">Provide a reason for rejection. This will be sent to the hospital via email.</p>
            <textarea
              value={reasonText}
              onChange={e => setReasonText(e.target.value)}
              placeholder="e.g. Invalid license number, unreachable phone..."
              className="w-full p-4 rounded-xl border border-slate-200 focus:border-orange-400 outline-none text-sm min-h-[120px] resize-none mb-4"
            />
            <div className="flex gap-3">
              <button onClick={() => rejectMut.mutate({ id: rejectReason.id, reason: reasonText })}
                disabled={rejectMut.isPending}
                className="flex-1 bg-orange-600 text-white font-bold py-3 rounded-xl hover:bg-orange-700 transition disabled:opacity-50">
                {rejectMut.isPending ? 'Processing...' : 'Send Rejection'}
              </button>
              <button onClick={() => { setRejectReason(null); setReasonText('') }}
                className="flex-1 bg-slate-100 text-slate-600 font-bold py-3 rounded-xl hover:bg-slate-200 transition">
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default AdminHospitalsPage
