import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { getDashboardStats, getAllHospitals, verifyHospital, getAllDonationRequests } from '../../api/admin.api'
import LoadingSpinner from '../../components/shared/LoadingSpinner.jsx'
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts'
import { RiGroupLine, RiHospitalLine, RiDropLine, RiAlertLine, RiCheckLine } from 'react-icons/ri'
import toast from 'react-hot-toast'

const COLORS = ['#f59e0b', '#0060a8', '#43a047', '#b7131a', '#6b7280']

const StatCard = ({ icon: Icon, label, value, color, bg, delay }) => (
  <div className={`bg-white rounded-2xl p-6 shadow-sm border border-slate-100 flex items-center gap-4 transition-all hover:shadow-md hover:-translate-y-1 animate-fadeIn`} style={{ animationDelay: `${delay}ms` }}>
    <div className={`w-14 h-14 ${bg} rounded-2xl flex items-center justify-center flex-shrink-0 shadow-sm`}>
      <Icon size={26} className={color} />
    </div>
    <div>
      <p className="text-2xl font-black text-slate-800 tracking-tight">{value ?? "0"}</p>
      <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">
        {label}
      </p>
    </div>
  </div>
);

const AdminDashboard = () => {
  const qc = useQueryClient()
  
  // Synced data with 15s refetch
  const { data: statsData, isLoading } = useQuery({ 
    queryKey: ['admin-stats'], 
    queryFn: getDashboardStats,
    refetchInterval: 15000 
  })
  const { data: hospData } = useQuery({ 
    queryKey: ['admin-hospitals'], 
    queryFn: getAllHospitals,
    refetchInterval: 15000
  })
  const { data: donationsData } = useQuery({ 
    queryKey: ['admin-donation-requests'], 
    queryFn: getAllDonationRequests,
    refetchInterval: 15000
  })

  const stats = statsData?.data
  const unverified = (hospData?.data?.data?.hospitals || []).filter(h => !h.isVerified).slice(0, 5)
  const allDonations = Array.isArray(donationsData?.data) ? donationsData.data : []

  const verifyMut = useMutation({
    mutationFn: verifyHospital,
    onSuccess: () => { qc.invalidateQueries(['admin-hospitals']); toast.success('Hospital verified') },
    onError: () => toast.error('Verification failed'),
  })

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
    <div className="space-y-8 pb-10">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black text-slate-800 tracking-tight">System Command</h1>
          <p className="text-slate-500 text-sm font-medium">Platform-wide oversight and verification management.</p>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-5">
        <StatCard icon={RiGroupLine} label="Total Users" value={stats?.users?.total} color="text-blue-600" bg="bg-blue-50" delay={0} />
        <StatCard icon={RiHospitalLine} label="Hospitals" value={stats?.hospitals?.total} color="text-indigo-600" bg="bg-indigo-50" delay={100} />
        <StatCard icon={RiDropLine} label="Donation Req" value={stats?.requests?.donation?.total} color="text-red-600" bg="bg-red-50" delay={200} />
        <StatCard icon={RiDropLine} label="Receive Req" value={stats?.requests?.receive?.total} color="text-purple-600" bg="bg-purple-50" delay={300} />
        <StatCard icon={RiAlertLine} label="Active Alerts" value={stats?.alerts?.active} color="text-orange-600" bg="bg-orange-50" delay={400} />
      </div>

      <div className="grid lg:grid-cols-3 gap-8">
        {/* Line Chart */}
        <div className="lg:col-span-2 bg-white rounded-3xl p-8 shadow-sm border border-slate-100">
          <div className="flex items-center justify-between mb-8">
            <h3 className="font-black text-slate-800 tracking-tight">Request Trajectory</h3>
            <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest bg-slate-50 px-3 py-1 rounded-full">Last 14 Days</span>
          </div>
          {lineData.some(d => d.requests > 0) ? (
            <ResponsiveContainer width="100%" height={250}>
              <LineChart data={lineData}>
                <XAxis dataKey="date" axisLine={false} tickLine={false} tick={{ fontSize: 10, fontWeight: 700, fill: '#94a3b8' }} dy={10} interval={2} />
                <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 10, fontWeight: 700, fill: '#94a3b8' }} allowDecimals={false} />
                <Tooltip contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }} />
                <Line type="monotone" dataKey="requests" name="Requests" stroke="#b7131a" strokeWidth={4} dot={{ r: 4, fill: '#b7131a', strokeWidth: 2, stroke: '#fff' }} activeDot={{ r: 6 }} />
              </LineChart>
            </ResponsiveContainer>
          ) : <div className="py-20 text-center text-slate-300 font-medium italic">No recent request activity</div>}
        </div>

        {/* Pie Chart */}
        <div className="bg-white rounded-3xl p-8 shadow-sm border border-slate-100">
          <h3 className="font-black text-slate-800 tracking-tight mb-8">Status Distribution</h3>
          <ResponsiveContainer width="100%" height={250}>
            <PieChart>
              <Pie data={pieData} cx="50%" cy="50%" innerRadius={60} outerRadius={85} dataKey="value" stroke="none">
                {pieData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
              </Pie>
              <Tooltip contentStyle={{ borderRadius: '12px', border: 'none' }} />
              <Legend iconType="circle" wrapperStyle={{ paddingTop: '20px', fontSize: '11px', fontWeight: 'bold', color: '#64748b' }} />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Verification Queue */}
      {unverified.length > 0 && (
        <div className="bg-white rounded-3xl shadow-sm border border-slate-100 overflow-hidden">
          <div className="px-8 py-6 border-b border-slate-50 flex items-center justify-between bg-slate-50/50">
            <div>
               <h3 className="font-black text-slate-800 tracking-tight">Pending Verifications</h3>
               <p className="text-xs text-slate-500 font-medium mt-0.5">Review and authorize new medical facilities.</p>
            </div>
            <span className="text-[10px] text-orange-600 font-black bg-orange-100 px-3 py-1.5 rounded-2xl uppercase tracking-widest">{unverified.length} pending</span>
          </div>
          <div className="divide-y divide-slate-50">
            {unverified.map(h => (
              <div key={h._id} className="px-8 py-5 flex items-center justify-between hover:bg-slate-50/30 transition-colors">
                <div className="flex items-center gap-4">
                   <div className="w-12 h-12 bg-slate-100 rounded-2xl flex items-center justify-center text-slate-400">
                      <RiHospitalLine size={24} />
                   </div>
                   <div>
                      <p className="font-black text-slate-800 tracking-tight">{h.name}</p>
                      <p className="text-slate-400 text-xs font-medium mt-0.5">{h.email} · {h.address}</p>
                   </div>
                </div>
                <button onClick={() => verifyMut.mutate(h._id)}
                  className="flex items-center gap-2 bg-green-600 text-white text-xs font-bold px-6 py-2.5 rounded-2xl hover:bg-green-700 transition shadow-lg shadow-green-100">
                  <RiCheckLine size={16} /> Authorize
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
