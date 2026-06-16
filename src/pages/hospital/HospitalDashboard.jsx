import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { getHospitalDashboard, triggerLowStockAlert } from "../../api/hospital.api";
import LoadingSpinner from "../../components/shared/LoadingSpinner.jsx";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import {
  RiFileList3Line,
  RiAlertLine,
  RiArrowRightLine,
  RiNotificationLine,
  RiCheckLine,
} from "react-icons/ri";
import { MdBloodtype } from "react-icons/md";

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

const HospitalDashboard = () => {
  const [alertedItems, setAlertedItems] = useState({});
  const queryClient = useQueryClient();

  // Synced data with 15s refetch
  const { data, isLoading } = useQuery({
    queryKey: ["hospital-dashboard"],
    queryFn: getHospitalDashboard,
    refetchInterval: 15000,
  });

  const alertMutation = useMutation({
    mutationFn: triggerLowStockAlert,
    onSuccess: (_, inventoryId) => {
      setAlertedItems((prev) => ({ ...prev, [inventoryId]: true }));
      queryClient.invalidateQueries({ queryKey: ["hospital-dashboard"] });
    },
  });

  const stats = data?.data;

  const chartData = [
    {
      name: "Pending",
      Donation: stats?.requests?.donation?.pending || 0,
      Receive: stats?.requests?.receive?.pending || 0,
    },
    {
      name: "Scheduled",
      Donation: stats?.appointments?.scheduled || 0,
      Receive: 0,
    },
    {
      name: "Completed",
      Donation: stats?.appointments?.completed || 0,
      Receive: 0,
    },
  ];

  if (isLoading) return <LoadingSpinner fullPage />;

  return (
    <div className="space-y-8 pb-10 animate-fadeIn">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h1 className="mobile-title tracking-tight text-slate-800">
            Hospital Command Center
          </h1>
          <p className="text-slate-500 text-sm font-medium mt-1">
            Monitor inventory, requests, and life-saving operations.
          </p>
        </div>
        <div className="flex flex-col sm:flex-row gap-3">
          <Link
            to="/hospital/requests"
            className="flex items-center justify-center gap-2 bg-[#0060a8] text-white text-xs font-bold px-5 py-3 rounded-2xl hover:opacity-90 transition shadow-lg shadow-blue-100"
          >
            <RiFileList3Line size={18} /> Review Requests
          </Link>
          <Link
            to="/hospital/alerts"
            className="flex items-center justify-center gap-2 bg-primary text-white text-xs font-bold px-5 py-3 rounded-2xl hover:opacity-90 transition shadow-lg shadow-red-100"
          >
            <RiAlertLine size={18} /> Emergency Broadcast
          </Link>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 xs:grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4 sm:gap-5">
        <StatCard icon={RiFileList3Line} label="Pending Donations" value={stats?.requests?.donation?.pending} color="text-[#0060a8]" bg="bg-blue-50" delay={0} />
        <StatCard icon={MdBloodtype} label="Pending Receives" value={stats?.requests?.receive?.pending} color="text-red-600" bg="bg-red-50" delay={100} />
        <StatCard icon={RiAlertLine} label="Urgent Cases" value={stats?.requests?.receive?.urgent} color="text-purple-600" bg="bg-purple-50" delay={200} />
        <StatCard icon={RiCheckLine} label="Appts Today" value={stats?.appointments?.scheduled} color="text-green-600" bg="bg-green-50" delay={300} />
        <StatCard icon={RiNotificationLine} label="Low Stock Types" value={stats?.inventory?.lowStockCount} color="text-orange-600" bg="bg-orange-50" delay={400} />
      </div>

      <div className="grid lg:grid-cols-3 gap-8">
        {/* Requests Chart */}
        <div className="lg:col-span-2 bg-white rounded-3xl p-8 shadow-sm border border-slate-100">
          <div className="flex items-center justify-between mb-8">
            <h3 className="font-black text-slate-800 tracking-tight">Operational Insights</h3>
            <div className="flex gap-4">
               <div className="flex items-center gap-1.5">
                  <div className="w-3 h-3 rounded-full bg-[#b7131a]"></div>
                  <span className="text-[10px] font-black text-slate-400 uppercase">Donations</span>
               </div>
               <div className="flex items-center gap-1.5">
                  <div className="w-3 h-3 rounded-full bg-[#0060a8]"></div>
                  <span className="text-[10px] font-black text-slate-400 uppercase">Requests</span>
               </div>
            </div>
          </div>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={chartData}>
              <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 11, fontWeight: 700, fill: '#94a3b8' }} dy={10} />
              <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 11, fontWeight: 700, fill: '#94a3b8' }} />
              <Tooltip cursor={{ fill: '#f8fafc' }} contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }} />
              <Bar dataKey="Donation" fill="#b7131a" radius={[6, 6, 0, 0]} barSize={40} />
              <Bar dataKey="Receive" fill="#0060a8" radius={[6, 6, 0, 0]} barSize={40} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Critical Inventory */}
        <div className="bg-white rounded-3xl p-8 shadow-sm border border-slate-100 flex flex-col">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="font-black text-slate-800 tracking-tight">Critical Inventory</h3>
              {stats?.inventory?.lowStockCount > 0 && (
                <p className="text-[10px] text-red-500 font-black uppercase tracking-widest mt-1">
                  Action Required
                </p>
              )}
            </div>
            <Link
              to="/hospital/inventory"
              className="w-8 h-8 bg-slate-50 rounded-xl flex items-center justify-center text-slate-400 hover:bg-primary hover:text-white transition-all"
            >
              <RiArrowRightLine size={18} />
            </Link>
          </div>

          <div className="flex-1 space-y-4">
            {!stats?.inventory?.lowStockItems?.length ? (
              <div className="flex flex-col items-center justify-center py-12 text-center">
                 <div className="w-16 h-16 bg-green-50 rounded-full flex items-center justify-center mb-4">
                    <RiCheckLine size={32} className="text-green-500" />
                 </div>
                 <p className="text-slate-400 text-sm font-medium leading-relaxed">
                   Stock levels are healthy across all blood types.
                 </p>
              </div>
            ) : (
              [...(stats.inventory.lowStockItems || [])]
                .sort((a, b) => a.availableBags - b.availableBags)
                .slice(0, 5)
                .map((item) => {
                  const threshold = item.lowStockThreshold ?? item.requiredBags ?? 5;
                  const pct = threshold > 0 ? Math.min(100, Math.round((item.availableBags / threshold) * 100)) : 100;
                  const tier = pct === 0 ? "Critical" : pct <= 25 ? "Critical" : pct <= 50 ? "Low" : pct <= 75 ? "Moderate" : "Healthy";
                  const tierColors = {
                    Critical: { bg: "bg-red-50 border-red-100", dot: "bg-red-500 text-white", bar: "bg-red-500", text: "text-red-600", badge: "bg-red-100 text-red-700" },
                    Low:      { bg: "bg-orange-50 border-orange-100", dot: "bg-white text-slate-400 border border-slate-100", bar: "bg-orange-500", text: "text-orange-600", badge: "bg-orange-100 text-orange-700" },
                    Moderate: { bg: "bg-yellow-50 border-yellow-100", dot: "bg-white text-slate-400 border border-slate-100", bar: "bg-yellow-400", text: "text-yellow-700", badge: "bg-yellow-100 text-yellow-700" },
                    Healthy:  { bg: "bg-slate-50 border-slate-100",  dot: "bg-white text-slate-400 border border-slate-100", bar: "bg-green-500",  text: "text-slate-700",   badge: "bg-green-100 text-green-700" },
                  };
                  const tc = tierColors[tier];
                  const alerted = alertedItems[item._id];
                  return (
                    <div
                      key={item._id}
                      className={`group flex items-center gap-4 p-4 rounded-2xl transition-all border ${tc.bg}`}
                    >
                      <div className={`w-12 h-12 rounded-2xl flex items-center justify-center flex-shrink-0 shadow-sm ${tc.dot}`}>
                        <span className="font-black text-sm tracking-tighter">{item.bloodType}</span>
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <p className={`text-xl font-black tracking-tighter ${tc.text}`}>
                            {item.availableBags} <span className="text-[10px] text-slate-400 uppercase tracking-widest ml-1">Bags</span>
                          </p>
                          <span className={`text-[10px] font-black px-2 py-0.5 rounded-full ${tc.badge}`}>{tier}</span>
                        </div>
                        <div className="w-full bg-slate-200 h-1 rounded-full overflow-hidden">
                           <div
                             className={`h-full rounded-full transition-all duration-1000 ${tc.bar}`}
                             style={{ width: `${pct}%` }}
                           ></div>
                        </div>
                      </div>
                      <button
                        onClick={() => alertMutation.mutate(item._id)}
                        disabled={alerted || alertMutation.isPending}
                        className={`w-10 h-10 rounded-xl flex items-center justify-center transition-all ${
                          alerted
                            ? "bg-green-100 text-green-600"
                            : "bg-white text-slate-400 hover:bg-primary hover:text-white shadow-sm"
                        }`}
                        title="Broadcast alert"
                      >
                        {alerted ? <RiCheckLine size={20} /> : <RiNotificationLine size={20} />}
                      </button>
                    </div>
                  );
                })
            )}
          </div>
          
          <Link to="/hospital/inventory" className="mt-6 w-full py-3 bg-slate-900 text-white rounded-2xl font-bold text-xs text-center hover:bg-slate-800 transition shadow-lg">
             Manage Full Inventory
          </Link>
        </div>
      </div>
    </div>
  );
};


export default HospitalDashboard;
