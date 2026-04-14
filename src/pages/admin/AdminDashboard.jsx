import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { getDashboardStats, getAllHospitals, verifyHospital, getAllDonationRequests } from '../../api/admin.api'
import LoadingSpinner from '../../components/shared/LoadingSpinner.jsx'
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts'
import { RiGroupLine, RiHospitalLine, RiDropLine, RiAlertLine, RiCheckLine, RiInformationLine } from 'react-icons/ri'
import toast from 'react-hot-toast'

const COLORS = ['#f59e0b', '#0060a8', '#43a047', '#b7131a', '#6b7280']

const AdminDashboard = () => {
  const qc = useQueryClient()
  const { data: statsData, isLoading } = useQuery({ queryKey: ['admin-stats'], queryFn: getDashboardStats })
  const { data: hospData } = useQuery({ queryKey: ['admin-hospitals'], queryFn: getAllHospitals })
  const { data: donationsData } = useQuery({ queryKey: ['admin-donation-requests'], queryFn: getAllDonationRequests })

  const stats = statsData?.data
  const unverified = (hospData?.data?.data?.hospitals || []).filter(h => !h.isVerified).slice(0, 5)
  const allDonations = Array.isArray(donationsData?.data) ? donationsData.data : []

  const verifyMut = useMutation({
    mutationFn: verifyHospital,
    onSuccess: () => { qc.invalidateQueries(['admin-hospitals']); toast.success('Hospital verified') },
    onError: () => toast.error('Verification failed'),
  })

  // Pie chart — live status breakdown from actual donation requests
  const statusCounts = allDonations.reduce((acc, r) => {
    acc[r.status] = (acc[r.status] || 0) + 1
    return acc
  }, {})
  const pieData = [
    { name: 'Pending',   value: statusCounts['Pending']   || 0 },
    { name: 'Matched',   value: statusCounts['Matched']   || 0 },
    { name: 'Approved',  value: statusCounts['Approved']  || 0 },
    { name: 'Completed', value: statusCounts['Completed'] || 0 },
    { name: 'Rejected',  value: statusCounts['Rejected']  || 0 },
  ].filter(d => d.value > 0)

  // Line chart — requests per day over last 14 days
  const lineData = (() => {
    const days = 14
    const map = {}
    const now = new Date()
    for (let i = days - 1; i >= 0; i--) {
      const d = new Date(now)
      d.setDate(d.getDate() - i)
      const key = d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short' })
      map[key] = { date: key, requests: 0 }
    }
    allDonations.forEach(r => {
      const key = new Date(r.createdAt).toLocaleDateString('en-GB', { day: '2-digit', month: 'short' })
      if (map[key]) map[key].requests += 1
    })
    return Object.values(map)
  })()

  if (isLoading) return <LoadingSpinner fullPage />

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-black text-gray-900">Operational Command</h1>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        {[
          { icon: RiGroupLine, label: 'Total Users', value: stats?.users?.total, color: 'text-blue-500', border: 'border-blue-400' },
          { icon: RiHospitalLine, label: 'Hospitals', value: stats?.hospitals?.total, color: 'text-blue-400', border: 'border-blue-300' },
          { icon: RiDropLine, label: 'Blood Requests', value: stats?.requests?.donation?.total, color: 'text-red-500', border: 'border-red-400' },
          { icon: RiDropLine, label: 'Receive Requests', value: stats?.requests?.receive?.total, color: 'text-purple-500', border: 'border-purple-400' },
          { icon: RiAlertLine, label: 'Active Alerts', value: stats?.alerts?.active, color: 'text-orange-500', border: 'border-orange-400' },
        ].map(({ icon: Icon, label, value, color, border }) => (
          <div key={label} className={`bg-gray-100 border-l-4 ${border} rounded-xl p-5`}>
            <Icon size={20} className={`${color} mb-2`} />
            <p className="text-2xl font-black text-gray-900">{value ?? '—'}</p>
            <p className="text-xs text-gray-500 font-semibold uppercase tracking-wide mt-1">{label}</p>
          </div>
        ))}
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Line chart */}
        <div className="lg:col-span-2 bg-gray-100 rounded-xl p-6">
          <div className="flex items-start justify-between mb-1">
            <h3 className="font-black text-gray-900">Donation Request Volume</h3>
          </div>
          <p className="text-xs text-gray-400 mb-4 flex items-center gap-1">
            <RiInformationLine size={13} />
            Number of new donation requests submitted per day over the last 14 days
          </p>
          {lineData.some(d => d.requests > 0) ? (
            <ResponsiveContainer width="100%" height={200}>
              <LineChart data={lineData}>
                <XAxis dataKey="date" tick={{ fontSize: 10, fill: '#6b7280' }} interval={2} />
                <YAxis tick={{ fontSize: 10, fill: '#6b7280' }} allowDecimals={false} />
                <Tooltip contentStyle={{ background: '#ffffff', border: '1px solid #e5e7eb', borderRadius: 8, color: '#111827' }} />
                <Line type="monotone" dataKey="requests" name="Requests" stroke="#b7131a" strokeWidth={2} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          ) : <p className="text-gray-300 text-sm text-center py-12">No requests in the last 14 days</p>}
        </div>

        {/* Pie chart */}
        <div className="bg-gray-100 rounded-xl p-6">
          <h3 className="font-black text-gray-900 mb-4">Request Status</h3>
          <ResponsiveContainer width="100%" height={200}>
            <PieChart>
              <Pie data={pieData} cx="50%" cy="50%" innerRadius={50} outerRadius={80} dataKey="value">
                {pieData.map((_, i) => <Cell key={i} fill={COLORS[i]} />)}
              </Pie>
              <Legend iconSize={10} wrapperStyle={{ fontSize: 11, color: '#6b7280' }} />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Unverified hospitals */}
      {unverified.length > 0 && (
        <div className="bg-gray-100 rounded-xl overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between">
            <h3 className="font-black text-gray-900">Pending Verification</h3>
            <span className="text-xs text-orange-600 font-bold bg-orange-100 px-2 py-1 rounded-full">{unverified.length} pending</span>
          </div>
          <div className="divide-y divide-gray-100">
            {unverified.map(h => (
              <div key={h._id} className="px-6 py-4 flex items-center justify-between">
                <div>
                  <p className="font-bold text-gray-900 text-sm">{h.name}</p>
                  <p className="text-gray-400 text-xs">{h.email} · {h.address}</p>
                </div>
                <button onClick={() => verifyMut.mutate(h._id)}
                  className="flex items-center gap-1.5 bg-green-600 text-white text-xs font-bold px-4 py-2 rounded-xl hover:bg-green-700 transition">
                  <RiCheckLine size={14} /> Verify
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

export default AdminDashboard
