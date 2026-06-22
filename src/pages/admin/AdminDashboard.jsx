import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { getDashboardStats, getAllHospitals, verifyHospital, getAllDonationRequests } from '../../api/admin.api'
import LoadingSpinner from '../../components/shared/LoadingSpinner.jsx'
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts'
import { RiGroupLine, RiHospitalLine, RiDropLine, RiAlertLine, RiCheckLine } from 'react-icons/ri'
import toast from 'react-hot-toast'
import { formatTime } from '../../utils/dateUtils'

const COLORS = ['#f59e0b', '#0060a8', '#43a047', '#b7131a', '#6b7280']

const StatCard = ({ icon: Icon, label, value, color, bg, delay }) => (
  <div className={`bg-white/80 backdrop-blur-xl rounded-3xl p-6 shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-white/20 flex items-center gap-5 transition-all hover:shadow-[0_20px_50px_rgba(0,0,0,0.1)] hover:-translate-y-2 animate-fadeIn`} style={{ animationDelay: `${delay}ms` }}>
    <div className={`w-16 h-16 ${bg} rounded-2xl flex items-center justify-center flex-shrink-0 shadow-inner`}>
      <Icon size={28} className={color} />
    </div>
    <div>
      <p className="text-3xl font-black text-slate-900 tracking-tighter leading-none mb-1">{value ?? "0"}</p>
      <p className="text-[11px] text-slate-400 font-bold uppercase tracking-[0.15em]">
        {label}
      </p>
    </div>
  </div>
);

const AdminDashboard = () => {
  const qc = useQueryClient()
  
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
  // FIX: Accessing the correct nested path from the backend response
  const allDonations = donationsData?.data?.data?.requests || []

  const verifyMut = useMutation({
    mutationFn: verifyHospital,
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['admin-hospitals'] }); toast.success('Hospital Authorized') },
    onError: () => toast.error('Authorization failed'),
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
    <div className="space-y-10 pb-20 max-w-[1600px] mx-auto">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-slate-100 pb-8">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <span className="w-2 h-2 bg-red-600 rounded-full animate-ping" />
            <span className="text-[10px] font-black text-red-600 uppercase tracking-[0.2em]">Live Intelligence</span>
          </div>
          <h1 className="text-4xl font-black text-slate-900 tracking-tighter">Command Center</h1>
          <p className="text-slate-500 font-medium mt-1">Strategic oversight and infrastructure management for MedBridge.</p>
        </div>
        <div className="flex gap-3">
            <div className="bg-white px-5 py-3 rounded-2xl border border-slate-100 shadow-sm flex flex-col items-end">
                <span className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">Uptime</span>
                <span className="text-sm font-black text-slate-800 tracking-tight">99.9%</span>
            </div>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-6">
        <StatCard icon={RiGroupLine} label="Total Users" value={stats?.users?.total} color="text-blue-600" bg="bg-blue-50" delay={0} />
        <StatCard icon={RiHospitalLine} label="Hospitals" value={stats?.hospitals?.total} color="text-indigo-600" bg="bg-indigo-50" delay={100} />
        <StatCard icon={RiDropLine} label="Donations" value={stats?.requests?.donation?.total} color="text-red-600" bg="bg-red-100/50" delay={200} />
        <StatCard icon={RiDropLine} label="Recipients" value={stats?.requests?.receive?.total} color="text-purple-600" bg="bg-purple-50" delay={300} />
        <StatCard icon={RiAlertLine} label="Active Alerts" value={stats?.alerts?.active} color="text-amber-600" bg="bg-amber-50" delay={400} />
      </div>

      <div className="grid lg:grid-cols-12 gap-8">
        {/* Line Chart */}
        <div className="lg:col-span-8 bg-white rounded-[2rem] p-10 shadow-[0_8px_30px_rgb(0,0,0,0.02)] border border-slate-100 relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-8 opacity-[0.03] group-hover:opacity-[0.05] transition-opacity">
            <RiDropLine size={180} className="text-red-600" />
          </div>
          <div className="flex items-center justify-between mb-10">
            <div>
                <h3 className="text-xl font-black text-slate-900 tracking-tight">Request Pulse</h3>
                <p className="text-xs text-slate-400 font-medium">Daily request volume aggregation</p>
            </div>
            <div className="flex items-center gap-2 bg-slate-50 px-4 py-2 rounded-xl">
                <span className="w-1.5 h-1.5 bg-red-600 rounded-full" />
                <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Historical 14D</span>
            </div>
          </div>
          {lineData.some(d => d.requests > 0) ? (
            <ResponsiveContainer width="100%" height={320}>
              <LineChart data={lineData}>
                <defs>
                    <linearGradient id="lineGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#b7131a" stopOpacity={0.1}/>
                        <stop offset="95%" stopColor="#b7131a" stopOpacity={0}/>
                    </linearGradient>
                </defs>
                <XAxis dataKey="date" axisLine={false} tickLine={false} tick={{ fontSize: 11, fontWeight: 700, fill: '#cbd5e1' }} dy={15} interval={1} />
                <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 11, fontWeight: 700, fill: '#cbd5e1' }} allowDecimals={false} />
                <Tooltip 
                    cursor={{ stroke: '#f1f5f9', strokeWidth: 2 }}
                    contentStyle={{ borderRadius: '24px', border: 'none', boxShadow: '0 25px 50px -12px rgb(0 0 0 / 0.15)', padding: '15px' }} 
                />
                <Line type="monotone" dataKey="requests" name="Requests" stroke="#b7131a" strokeWidth={5} dot={{ r: 6, fill: '#b7131a', strokeWidth: 3, stroke: '#fff' }} activeDot={{ r: 10, shadow: '0 0 20px rgba(183, 19, 26, 0.4)' }} />
              </LineChart>
            </ResponsiveContainer>
          ) : <div className="py-24 text-center text-slate-300 font-medium italic border-2 border-dashed border-slate-50 rounded-3xl">Awaiting system activity data...</div>}
        </div>

        {/* Pie Chart / Status */}
        <div className="lg:col-span-4 bg-white rounded-[2rem] p-10 shadow-[0_8px_30px_rgb(0,0,0,0.02)] border border-slate-100">
          <div className="mb-10">
            <h3 className="text-xl font-black text-slate-900 tracking-tight">System Health</h3>
            <p className="text-xs text-slate-400 font-medium">Request status distribution</p>
          </div>
          <ResponsiveContainer width="100%" height={320}>
            <PieChart>
              <Pie data={pieData} cx="50%" cy="50%" innerRadius={75} outerRadius={110} dataKey="value" stroke="#fff" strokeWidth={4} paddingAngle={8}>
                {pieData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
              </Pie>
              <Tooltip contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }} />
              <Legend iconType="circle" wrapperStyle={{ paddingTop: '30px', fontSize: '12px', fontWeight: '800', color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.05em' }} />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="grid lg:grid-cols-2 gap-8">
        {/* Verification Queue */}
        <div className="bg-white rounded-[2rem] shadow-sm border border-slate-100 overflow-hidden h-fit">
            <div className="px-10 py-8 border-b border-slate-50 flex items-center justify-between bg-slate-50/40">
                <div>
                    <h3 className="text-xl font-black text-slate-900 tracking-tight">Security Queue</h3>
                    <p className="text-sm text-slate-500 font-medium mt-1">Hospitals awaiting platform authorization.</p>
                </div>
                <div className="bg-orange-600 text-white text-[10px] font-black px-4 py-2 rounded-full uppercase tracking-widest shadow-lg shadow-orange-100">
                    {unverified.length} Action Items
                </div>
            </div>
            {unverified.length > 0 ? (
                <div className="divide-y divide-slate-50">
                    {unverified.map(h => (
                    <div key={h._id} className="px-10 py-6 flex items-center justify-between hover:bg-slate-50/50 transition-all group">
                        <div className="flex items-center gap-5">
                            <div className="w-14 h-14 bg-slate-100 rounded-2xl flex items-center justify-center text-slate-400 group-hover:bg-red-50 group-hover:text-red-600 transition-colors shadow-inner">
                                <RiHospitalLine size={28} />
                            </div>
                            <div>
                                <p className="font-black text-slate-900 tracking-tight text-lg">{h.name}</p>
                                <div className="flex items-center gap-2 mt-1">
                                    <span className="text-slate-400 text-xs font-bold">{h.email}</span>
                                    <span className="w-1 h-1 bg-slate-200 rounded-full" />
                                    <span className="text-slate-400 text-xs font-bold italic line-clamp-1 max-w-[200px]">{h.address}</span>
                                </div>
                            </div>
                        </div>
                        <button onClick={() => verifyMut.mutate(h._id)}
                        className="flex items-center gap-2 bg-slate-900 text-white text-xs font-black px-8 py-3.5 rounded-2xl hover:bg-red-600 transition-all shadow-xl shadow-slate-100 hover:shadow-red-200 active:scale-95">
                        <RiCheckLine size={18} /> Authorize
                        </button>
                    </div>
                    ))}
                </div>
            ) : (
                <div className="p-16 text-center">
                    <div className="w-20 h-20 bg-green-50 rounded-full flex items-center justify-center mx-auto mb-4">
                        <RiCheckLine size={40} className="text-green-600" />
                    </div>
                    <p className="font-black text-slate-800 tracking-tight text-xl">Queue is Clear</p>
                    <p className="text-slate-400 font-medium mt-1">All facilities have been processed.</p>
                </div>
            )}
        </div>

        {/* System Logs / Feed */}
        <div className="bg-white rounded-[2rem] shadow-sm border border-slate-100 overflow-hidden">
            <div className="px-10 py-8 border-b border-slate-50 bg-slate-50/40">
                <h3 className="text-xl font-black text-slate-900 tracking-tight">System Pulse</h3>
                <p className="text-sm text-slate-500 font-medium mt-1">Real-time platform activity stream.</p>
            </div>
            <div className="p-2">
                <div className="divide-y divide-slate-50">
                    {allDonations.slice(0, 6).map(r => (
                        <div key={r._id} className="p-6 flex items-start gap-5 hover:bg-slate-50/50 rounded-2xl transition-all">
                            <div className="mt-1.5 w-2 h-2 rounded-full bg-blue-500 shadow-[0_0_8px_rgba(59,130,246,0.5)]" />
                            <div className="flex-1">
                                <p className="text-sm font-bold text-slate-800 leading-snug">
                                    New <span className="text-red-600">{r.bloodType}</span> donation request initiated
                                </p>
                                <div className="flex items-center gap-3 mt-1.5">
                                    <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{formatTime(r.createdAt)}</span>
                                    <span className="w-1 h-1 bg-slate-200 rounded-full" />
                                    <span className={`text-[9px] font-black px-2 py-0.5 rounded-md uppercase tracking-wider ${
                                        r.status === 'Pending' ? 'bg-amber-100 text-amber-700' : 'bg-blue-100 text-blue-700'
                                    }`}>{r.status}</span>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
      </div>
    </div>
  )
}

export default AdminDashboard
