import { useState, useEffect } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { getAllUsers, deleteUser, toggleUserBan } from '../../api/admin.api'
import LoadingSpinner from '../../components/shared/LoadingSpinner.jsx'
import ConfirmDialog from '../../components/shared/ConfirmDialog.jsx'
import Pagination from '../../components/shared/Pagination.jsx'
import { RiSearchLine, RiDeleteBinLine, RiUserForbidLine, RiUserLine, RiTeamLine, RiVipCrownLine } from 'react-icons/ri'
import toast from 'react-hot-toast'

const AdminUsersPage = () => {
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState('all')
  const [confirm, setConfirm] = useState(null)
  const [page, setPage] = useState(1)
  const PER_PAGE = 10
  const qc = useQueryClient()

  const { data, isLoading } = useQuery({ queryKey: ['admin-users'], queryFn: getAllUsers })
  const all = data?.data?.data?.users || []

  const filtered = all.filter(u => {
    const matchSearch = !search || `${u.firstName} ${u.lastName} ${u.email}`.toLowerCase().includes(search.toLowerCase())
    const matchFilter = filter === 'all' || (filter === 'banned' && u.isBanned) || (filter === 'active' && !u.isBanned)
    return matchSearch && matchFilter
  })

  useEffect(() => { setPage(1) }, [search, filter])

  const totalPages = Math.ceil(filtered.length / PER_PAGE)
  const paginated = filtered.slice((page - 1) * PER_PAGE, page * PER_PAGE)

  const totalUsers  = all.length
  const activeUsers = all.filter(u => !u.isBanned).length
  const bannedUsers = all.filter(u => u.isBanned).length
  const adminUsers  = all.filter(u => u.role === 'Admin').length

  const banMut = useMutation({
    mutationFn: ({ id, isBanned }) => toggleUserBan(id, { isBanned }),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['admin-users'] }); toast.success('User status updated') },
    onError: () => toast.error('Failed'),
  })

  const deleteMut = useMutation({
    mutationFn: deleteUser,
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['admin-users'] }); toast.success('User deleted') },
    onError: () => toast.error('Delete failed'),
  })

  if (isLoading) return <LoadingSpinner fullPage />

  return (
    <div className="space-y-5 animate-fadeIn">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-black text-slate-900 tracking-tighter">Users</h1>
        <p className="text-slate-500 text-sm mt-1">Manage all registered users on the platform.</p>
      </div>

      {/* Stats Summary */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          { label: 'Total Users',   value: totalUsers,  icon: RiTeamLine,       color: 'text-violet-600', bg: 'bg-violet-50',  border: 'border-violet-100' },
          { label: 'Active',        value: activeUsers, icon: RiUserLine,       color: 'text-green-600',  bg: 'bg-green-50',   border: 'border-green-100'  },
          { label: 'Banned',        value: bannedUsers, icon: RiUserForbidLine, color: 'text-red-600',    bg: 'bg-red-50',     border: 'border-red-100'    },
          { label: 'Admins',        value: adminUsers,  icon: RiVipCrownLine,   color: 'text-amber-600',  bg: 'bg-amber-50',   border: 'border-amber-100'  },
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
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search name or email..."
            className="w-full pl-9 pr-4 py-2.5 bg-gray-100 border border-gray-200 rounded-xl text-gray-900 placeholder:text-gray-400 outline-none text-sm focus:border-violet-400 transition" />
        </div>
        <div className="flex flex-wrap gap-2">
          {['all','active','banned'].map(f => (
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
                {['Name','Email','Phone','Role','Status','Actions'].map(h => (
                  <th key={h} className="px-6 py-4 text-left text-[10px] font-black text-gray-400 uppercase tracking-wider whitespace-nowrap">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {paginated.map(u => (
                <tr key={u._id} className="hover:bg-gray-50/50 transition">
                  <td className="px-6 py-4 font-semibold text-gray-900 whitespace-nowrap">{u.firstName} {u.lastName}</td>
                  <td className="px-6 py-4 text-gray-500 text-xs whitespace-nowrap">{u.email}</td>
                  <td className="px-6 py-4 text-gray-500 text-xs whitespace-nowrap">{u.phone || '—'}</td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className="text-xs font-bold text-blue-700 bg-blue-100 px-2.5 py-1 rounded-full">{u.role}</span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`text-xs font-bold px-2.5 py-1 rounded-full ${u.isBanned ? 'bg-red-100 text-red-600' : 'bg-green-100 text-green-600'}`}>
                      {u.isBanned ? 'Banned' : 'Active'}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center gap-2">
                      <button onClick={() => banMut.mutate({ id: u._id, isBanned: !u.isBanned })}
                        className="p-1.5 rounded-lg hover:bg-gray-200 text-gray-400 hover:text-orange-500 transition" title={u.isBanned ? 'Unban' : 'Ban'}>
                        {u.isBanned ? <RiUserLine size={16} /> : <RiUserForbidLine size={16} />}
                      </button>
                      <button onClick={() => setConfirm(u._id)}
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
        {filtered.length === 0 && <p className="text-center text-gray-300 text-sm py-12">No users found</p>}
      </div>

      <ConfirmDialog
        open={!!confirm}
        message="Permanently delete this user? This cannot be undone."
        onConfirm={() => { deleteMut.mutate(confirm); setConfirm(null) }}
        onCancel={() => setConfirm(null)}
        confirmLabel="Delete User"
      />
    </div>
  )
}

export default AdminUsersPage
