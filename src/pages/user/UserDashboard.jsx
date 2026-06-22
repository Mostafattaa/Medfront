import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import {
  getDashboard,
  getNotifications,
  markNotifRead,
  getMedicalRecord,
} from "../../api/user.api";
import useAuthStore from "../../store/authStore";
import LoadingSpinner from "../../components/shared/LoadingSpinner.jsx";
import NotificationCard from "../../components/cards/NotificationCard.jsx";
import {
  RiDropLine,
  RiCalendarLine,
  RiHeartPulseLine,
  RiAlertLine,
  RiCloseLine,
  RiArrowRightLine,
} from "react-icons/ri";
import { MdBloodtype } from "react-icons/md";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";

const StatCard = ({ icon: Icon, label, value, color, bg, delay }) => (
  <div className={`bg-white rounded-2xl p-4 sm:p-5 shadow-sm border border-slate-100 flex items-center gap-3 sm:gap-4 transition-all hover:shadow-md hover:-translate-y-1 animate-fadeIn`} style={{ animationDelay: `${delay}ms` }}>
    <div className={`w-12 h-12 sm:w-14 sm:h-14 ${bg} rounded-2xl flex items-center justify-center flex-shrink-0 shadow-sm`}>
      <Icon size={24} className={color} />
    </div>
    <div>
      <p className="text-xl sm:text-2xl font-black text-slate-800 tracking-tight leading-none mb-1">{value ?? "0"}</p>
      <p className="text-[9px] sm:text-[10px] text-slate-400 font-bold uppercase tracking-wider">
        {label}
      </p>
    </div>
  </div>
);

const UserDashboard = () => {
  const { user } = useAuthStore();
  const qc = useQueryClient();
  const [dismissedAlerts, setDismissedAlerts] = useState([]);

  // Synced data with 15s refetch
  const { data: dashData, isLoading } = useQuery({
    queryKey: ["user-dashboard"],
    queryFn: getDashboard,
    refetchInterval: 15000,
  });

  const { data: notifData } = useQuery({
    queryKey: ["notifications"],
    queryFn: getNotifications,
    refetchInterval: 15000,
  });

  const { data: medRecordData } = useQuery({
    queryKey: ["medical-record"],
    queryFn: getMedicalRecord,
    retry: false,
  });

  const readMut = useMutation({
    mutationFn: markNotifRead,
    onSuccess: () => qc.invalidateQueries({ queryKey: ["notifications"] }),
  });

  const stats = dashData?.data;
  const allNotifications = Array.isArray(notifData?.data) ? notifData.data : [];
  const medRecord = medRecordData?.data || null;

  const bloodEligible = stats?.eligibility?.blood?.eligible;
  const plasmaEligible = stats?.eligibility?.plasma?.eligible;
  const recordIncomplete = !medRecord || medRecord.bloodType === 'unknown';

  const emergencyAlerts = allNotifications.filter(
    (n) => n.alertId && !n.isRead && !dismissedAlerts.includes(n._id),
  );

  const recentNotifications = allNotifications
    .filter((n) => !n.alertId)
    .slice(0, 5);

  if (isLoading) return <LoadingSpinner fullPage />;

  const handleDismissAlert = (n) => {
    readMut.mutate(n._id);
    setDismissedAlerts((prev) => [...prev, n._id]);
  };

  return (
    <div className="space-y-6 sm:space-y-8 pb-10 animate-fadeIn">
      {/* Emergency alerts */}
      {emergencyAlerts.length > 0 && (
        <div className="space-y-3">
          {emergencyAlerts.map((alert) => (
            <div
              key={alert._id}
              className="bg-gradient-to-r from-red-600 to-red-500 text-white rounded-2xl p-4 sm:p-5 flex items-start justify-between gap-3 sm:gap-4 shadow-lg shadow-red-200 animate-pulse-subtle"
            >
              <div className="flex items-start gap-3 sm:gap-4">
                <div className="w-10 h-10 sm:w-12 sm:h-12 bg-white/20 rounded-2xl flex items-center justify-center flex-shrink-0 shadow-inner">
                  <RiAlertLine size={22} className="text-white" />
                </div>
                <div className="flex-1">
                  <p className="font-black text-base sm:text-lg tracking-tight">Emergency Blood Need!</p>
                  <p className="text-red-50 text-xs sm:text-sm opacity-90 leading-relaxed break-words">
                    {alert.objective}
                  </p>
                  <Link to="/blood-board" className="inline-block mt-3 bg-white text-red-600 px-4 py-2 rounded-xl font-bold text-xs hover:bg-red-50 transition shadow-sm">
                    Respond Now
                  </Link>
                </div>
              </div>
              <button
                onClick={() => handleDismissAlert(alert)}
                className="w-8 h-8 flex-shrink-0 flex items-center justify-center rounded-xl bg-white/20 hover:bg-white/30 transition"
              >
                <RiCloseLine size={18} className="text-white" />
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Primary Actions (Donate / Request) */}
      <div className="grid sm:grid-cols-2 gap-4 sm:gap-6">
        {/* Request Button */}
        <Link to="/requests/receive" className="relative overflow-hidden bg-gradient-to-br from-[#0060a8] to-[#004e8c] rounded-3xl p-6 sm:p-8 text-white shadow-lg shadow-blue-200/50 transition-all hover:shadow-xl hover:-translate-y-1 group">
          <div className="absolute top-0 right-0 w-48 h-48 bg-white/10 rounded-full blur-3xl -mr-16 -mt-16 transition-transform duration-700 group-hover:scale-150 pointer-events-none"></div>
          <div className="relative z-10 flex items-center justify-between">
            <div>
              <h2 className="text-2xl sm:text-3xl font-black mb-1">Request Blood</h2>
              <p className="text-blue-100 text-sm font-medium pr-4">For emergencies, surgeries, or treatments.</p>
              <div className="mt-4 flex items-center gap-2 text-xs font-bold bg-white/20 w-max px-3 py-1.5 rounded-full backdrop-blur-sm group-hover:bg-white/30 transition-colors">
                Create Request <RiArrowRightLine />
              </div>
            </div>
            <div className="w-14 h-14 sm:w-16 sm:h-16 bg-white/20 rounded-2xl flex items-center justify-center backdrop-blur-sm group-hover:bg-white/30 transition-colors shrink-0">
              <RiDropLine size={32} className="text-white" />
            </div>
          </div>
        </Link>

        {/* Donate Button */}
        <Link to="/blood-board" className="relative overflow-hidden bg-gradient-to-br from-red-600 to-red-700 rounded-3xl p-6 sm:p-8 text-white shadow-lg shadow-red-200/50 transition-all hover:shadow-xl hover:-translate-y-1 group">
          <div className="absolute top-0 right-0 w-48 h-48 bg-white/10 rounded-full blur-3xl -mr-16 -mt-16 transition-transform duration-700 group-hover:scale-150 pointer-events-none"></div>
          <div className="relative z-10 flex items-center justify-between">
            <div>
              <h2 className="text-2xl sm:text-3xl font-black mb-1">Donate Blood</h2>
              <p className="text-red-100 text-sm font-medium pr-4">Find patients in need and save lives today.</p>
              <div className="mt-4 flex items-center gap-2 text-xs font-bold bg-white/20 w-max px-3 py-1.5 rounded-full backdrop-blur-sm group-hover:bg-white/30 transition-colors">
                View Blood Board <RiArrowRightLine />
              </div>
            </div>
            <div className="w-14 h-14 sm:w-16 sm:h-16 bg-white/20 rounded-2xl flex items-center justify-center backdrop-blur-sm group-hover:bg-white/30 transition-colors shrink-0">
              <RiHeartPulseLine size={32} className="text-white" />
            </div>
          </div>
        </Link>
      </div>

      {/* Hero Header */}
      <div className="bg-white rounded-3xl p-5 sm:p-8 shadow-sm border border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-5 sm:gap-6 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-red-50 rounded-full blur-3xl opacity-50 -mr-32 -mt-32 pointer-events-none"></div>
        <div className="relative z-10 flex-1">
          <h1 className="text-2xl sm:text-3xl font-black text-slate-800 tracking-tight">
            Welcome back,{" "}
            <span className="text-red-600">{user?.firstName || "User"}</span>!
          </h1>
          <p className="text-slate-500 text-sm sm:text-base mt-1.5 font-medium">
            You&apos;ve helped save up to <span className="text-red-600 font-black text-lg">{(stats?.donations?.total || 0) * 3}</span> lives so far.
          </p>
        </div>
        <div className="relative z-10 flex items-center gap-3 sm:gap-4 shrink-0">
          <Link to="/appointments" className="hidden sm:flex items-center gap-2 bg-slate-50 text-slate-700 px-4 py-2.5 rounded-xl font-bold text-xs sm:text-sm border border-slate-200 hover:bg-slate-100 transition">
            <RiCalendarLine size={18} /> My Appointments
          </Link>
          {user?.bloodType ? (
             <div className="flex flex-col items-center">
               <div className="w-14 h-14 sm:w-16 sm:h-16 bg-red-50 rounded-2xl flex items-center justify-center shadow-inner mb-1.5 border border-red-100">
                  <span className="text-xl sm:text-2xl font-black text-red-600">{user.bloodType}</span>
               </div>
               <span className="text-[9px] sm:text-[10px] font-black text-slate-400 uppercase tracking-widest">Group</span>
             </div>
          ) : (
            <div className="w-14 h-14 sm:w-16 sm:h-16 bg-slate-50 rounded-2xl flex items-center justify-center shadow-inner mb-1.5 border border-slate-100">
               <MdBloodtype size={28} className="text-slate-300" />
            </div>
          )}
        </div>
        {/* Mobile appointments button */}
        <Link to="/appointments" className="sm:hidden flex items-center justify-center gap-2 w-full bg-slate-50 text-slate-700 px-4 py-3 rounded-xl font-bold text-sm border border-slate-200 hover:bg-slate-100 transition mt-1">
          <RiCalendarLine size={18} /> My Appointments
        </Link>
      </div>

      <div className="grid lg:grid-cols-3 gap-6 sm:gap-8">
        {/* Main Feed */}
        <div className="lg:col-span-2 space-y-6 sm:space-y-8">
          
          {/* Eligibility Status */}
          <div className="grid sm:grid-cols-2 gap-4 sm:gap-5">
            <div className={`rounded-2xl p-5 border-2 transition-all hover:shadow-md ${
              recordIncomplete ? 'bg-blue-50/50 border-blue-100' : bloodEligible ? 'bg-green-50/50 border-green-100' : 'bg-red-50/50 border-red-100'
            }`}>
              <div className="flex items-start gap-4">
                <div className={`w-12 h-12 rounded-2xl flex items-center justify-center flex-shrink-0 ${
                  recordIncomplete ? 'bg-blue-100 text-blue-500' : bloodEligible ? 'bg-green-100 text-green-600' : 'bg-red-100 text-red-500'
                }`}>
                  <RiDropLine size={24} />
                </div>
                <div className="flex-1">
                  <p className={`font-black tracking-tight ${
                    recordIncomplete ? 'text-blue-800' : bloodEligible ? 'text-green-800' : 'text-red-800'
                  }`}>
                    {recordIncomplete ? 'Medical Record Pending' : bloodEligible ? 'Ready to Donate Blood' : 'Blood Donation Rest Period'}
                  </p>
                  <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                    {recordIncomplete ? 'Complete your record to unlock status.' : stats?.eligibility?.blood?.reason}
                  </p>
                </div>
              </div>
            </div>

            <div className={`rounded-2xl p-5 border-2 transition-all hover:shadow-md ${
              recordIncomplete ? 'bg-blue-50/50 border-blue-100' : plasmaEligible ? 'bg-purple-50/50 border-purple-100' : 'bg-slate-50 border-slate-200'
            }`}>
              <div className="flex items-start gap-4">
                <div className={`w-12 h-12 rounded-2xl flex items-center justify-center flex-shrink-0 ${
                  recordIncomplete ? 'bg-blue-100 text-blue-500' : plasmaEligible ? 'bg-purple-100 text-purple-600' : 'bg-slate-200 text-slate-400'
                }`}>
                  <RiHeartPulseLine size={24} />
                </div>
                <div className="flex-1">
                  <p className={`font-black tracking-tight ${
                    recordIncomplete ? 'text-blue-800' : plasmaEligible ? 'text-purple-800' : 'text-slate-700'
                  }`}>
                    {recordIncomplete ? 'Plasma Status Locked' : plasmaEligible ? 'Ready to Donate Plasma' : 'Not Eligible for Plasma'}
                  </p>
                  <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                    {recordIncomplete ? 'Set up your health profile first.' : stats?.eligibility?.plasma?.reason}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Stats Cards */}
          <div className="grid grid-cols-2 gap-4 sm:gap-5">
            <StatCard icon={RiDropLine} label="Donations" value={stats?.donations?.total} color="text-red-600" bg="bg-red-50" delay={0} />
            <StatCard icon={RiHeartPulseLine} label="Requests" value={stats?.receiveRequests?.total} color="text-purple-600" bg="bg-purple-50" delay={100} />
            <StatCard icon={RiAlertLine} label="Active" value={(stats?.donations?.pending || 0) + (stats?.receiveRequests?.pending || 0)} color="text-amber-600" bg="bg-amber-50" delay={200} />
            <StatCard icon={RiCalendarLine} label="Appts" value={stats?.upcomingAppointments} color="text-blue-600" bg="bg-blue-50" delay={300} />
          </div>

        </div>

        {/* Sidebar */}
        <div className="space-y-6 sm:space-y-8">
           <div className="bg-white rounded-3xl p-5 sm:p-6 shadow-sm border border-slate-100">
              <div className="flex items-center justify-between mb-5">
                <h2 className="text-sm font-black text-slate-800 uppercase tracking-widest">Recent Activity</h2>
                <Link to="/notifications" className="text-xs text-primary font-bold hover:underline">All</Link>
              </div>
              <div className="space-y-4">
                {recentNotifications.length > 0 ? (
                  recentNotifications.map((n) => (
                    <NotificationCard key={n._id} notification={n} />
                  ))
                ) : (
                  <p className="text-center text-slate-400 text-xs py-8 bg-slate-50 rounded-xl font-medium border border-slate-100">No recent activity</p>
                )}
              </div>
           </div>
        </div>
      </div>
    </div>
  );
};

export default UserDashboard;

