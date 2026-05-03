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
} from "react-icons/ri";
import { MdBloodtype } from "react-icons/md";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";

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
    onSuccess: () => qc.invalidateQueries(["notifications"]),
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
              className="bg-gradient-to-r from-red-600 to-red-500 text-white rounded-2xl p-5 flex items-start justify-between gap-4 shadow-lg shadow-red-200 animate-pulse-subtle"
            >
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 bg-white/20 rounded-2xl flex items-center justify-center flex-shrink-0 shadow-inner">
                  <RiAlertLine size={22} className="text-white" />
                </div>
                <div className="flex-1">
                  <p className="font-black text-lg tracking-tight">Emergency Blood Need!</p>
                  <p className="text-red-50 text-sm opacity-90 leading-relaxed break-words">
                    {alert.objective}
                  </p>
                  <Link to="/requests/donate" className="inline-block mt-3 bg-white text-red-600 px-4 py-2 rounded-xl font-bold text-xs hover:bg-red-50 transition shadow-sm">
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

      {/* Hero Header */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 shadow-sm border border-slate-100 flex flex-col md:flex-row md:items-center justify-between gap-6 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-red-50 rounded-full blur-3xl opacity-50 -mr-32 -mt-32"></div>
        <div className="relative z-10 flex-1">
          <h1 className="mobile-title text-slate-800 tracking-tight">
            Welcome back,{" "}
            <span className="text-primary">{user?.firstName || "User"}</span>!
          </h1>
          <p className="text-slate-500 text-sm mt-2 font-medium">
            You&apos;ve helped save up to <span className="text-red-600 font-black">{(stats?.donations?.total || 0) * 3}</span> lives so far.
          </p>
          <div className="flex flex-col xs:flex-row gap-3 mt-6">
            <Link to="/requests/donate" className="bg-primary text-white px-6 py-3 rounded-2xl font-black text-sm shadow-lg shadow-red-200 hover:-translate-y-0.5 transition text-center">Donate Now</Link>
            <Link to="/appointments" className="bg-slate-50 text-slate-700 px-6 py-3 rounded-2xl font-black text-sm border border-slate-200 hover:bg-slate-100 transition text-center">My Appointments</Link>
          </div>
        </div>
        <div className="relative z-10 flex flex-col items-center gap-2 shrink-0">
          {user?.bloodType ? (
             <div className="flex flex-col items-center">
               <div className="w-16 h-16 bg-red-50 rounded-2xl flex items-center justify-center shadow-inner mb-2 border border-red-100">
                  <span className="text-2xl font-black text-red-600">{user.bloodType}</span>
               </div>
               <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Your Group</span>
             </div>
          ) : (
            <MdBloodtype size={48} className="text-red-100" />
          )}
        </div>
      </div>

      {/* Eligibility Status */}
      <div className="grid md:grid-cols-2 gap-5">
        <div className={`rounded-2xl p-5 border-2 transition-all hover:scale-[1.01] ${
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

        <div className={`rounded-2xl p-5 border-2 transition-all hover:scale-[1.01] ${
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
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-5">
        <StatCard icon={RiDropLine} label="Donations" value={stats?.donations?.total} color="text-red-600" bg="bg-red-50" delay={0} />
        <StatCard icon={RiHeartPulseLine} label="Requests" value={stats?.receiveRequests?.total} color="text-purple-600" bg="bg-purple-50" delay={100} />
        <StatCard icon={RiAlertLine} label="Active" value={(stats?.donations?.pending || 0) + (stats?.receiveRequests?.pending || 0)} color="text-amber-600" bg="bg-amber-50" delay={200} />
        <StatCard icon={RiCalendarLine} label="Appts" value={stats?.upcomingAppointments} color="text-blue-600" bg="bg-blue-50" delay={300} />
      </div>

      <div className="grid lg:grid-cols-3 gap-8">
        {/* Main Feed */}
        <div className="lg:col-span-2 space-y-8">
           {/* Quick Access Grid */}
           <div className="grid grid-cols-2 gap-4">
              <Link to="/requests/receive" className="bg-white rounded-3xl p-6 border border-slate-100 shadow-sm hover:shadow-md transition-all group">
                <div className="w-12 h-12 bg-blue-50 rounded-2xl flex items-center justify-center mb-4 group-hover:bg-blue-600 group-hover:text-white transition-all">
                  <RiDropLine size={24} />
                </div>
                <h3 className="font-black text-slate-800 tracking-tight">Request Blood</h3>
                <p className="text-xs text-slate-400 mt-1">For emergencies or surgeries</p>
              </Link>
              <Link to="/blood-board" className="bg-white rounded-3xl p-6 border border-slate-100 shadow-sm hover:shadow-md transition-all group">
                <div className="w-12 h-12 bg-red-50 rounded-2xl flex items-center justify-center mb-4 group-hover:bg-red-600 group-hover:text-white transition-all">
                  <MdBloodtype size={24} />
                </div>
                <h3 className="font-black text-slate-800 tracking-tight">Blood Board</h3>
                <p className="text-xs text-slate-400 mt-1">Find people who need help</p>
              </Link>
           </div>
        </div>

        {/* Sidebar */}
        <div className="space-y-8">
           <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100">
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
                  <p className="text-center text-slate-300 text-xs py-10 italic">No recent activity</p>
                )}
              </div>
           </div>
        </div>
      </div>
    </div>
  );
};

export default UserDashboard;
