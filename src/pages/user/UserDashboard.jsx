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
  RiArrowRightLine,
  RiCloseLine,
} from "react-icons/ri";
import { MdBloodtype } from "react-icons/md";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";

const StatCard = ({ icon: Icon, label, value, color, bg }) => (
  <div className="bg-white rounded-xl p-5 shadow-sm border border-slate-100 flex items-center gap-4">
    <div
      className={`w-12 h-12 ${bg} rounded-xl flex items-center justify-center flex-shrink-0`}
    >
      <Icon size={22} className={color} />
    </div>
    <div>
      <p className="text-2xl font-black text-slate-800">{value ?? "—"}</p>
      <p className="text-xs text-slate-400 font-semibold uppercase tracking-wide">
        {label}
      </p>
    </div>
  </div>
);

const UserDashboard = () => {
  const { user } = useAuthStore();
  const qc = useQueryClient();
  const [dismissedAlerts, setDismissedAlerts] = useState([]);

  const { data: dashData, isLoading } = useQuery({
    queryKey: ["user-dashboard"],
    queryFn: getDashboard,
    refetchInterval: 30000,
    refetchIntervalInBackground: false,
  });

  const { data: notifData } = useQuery({
    queryKey: ["notifications"],
    queryFn: getNotifications,
    refetchInterval: 15000,
    refetchIntervalInBackground: false,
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

  // Determine eligibility display state
  const bloodEligible = stats?.eligibility?.blood?.eligible;
  const plasmaEligible = stats?.eligibility?.plasma?.eligible;
  // Record is "incomplete" if missing or blood type is unknown
  const recordIncomplete = !medRecord || medRecord.bloodType === 'unknown';
  // Record is "complete" if it exists and has a known blood type
  const recordComplete = medRecord && medRecord.bloodType && medRecord.bloodType !== 'unknown';

  // Emergency alerts: unread notifications that have an alertId
  const emergencyAlerts = allNotifications.filter(
    (n) => n.alertId && !n.isRead && !dismissedAlerts.includes(n._id),
  );

  const recentNotifications = allNotifications
    .filter((n) => !n.alertId) // exclude alerts from regular list
    .slice(0, 5);

  if (isLoading) return <LoadingSpinner fullPage />;

  const handleDismissAlert = (n) => {
    readMut.mutate(n._id);
    setDismissedAlerts((prev) => [...prev, n._id]);
  };

  return (
    <div className="space-y-6">
      {/* Emergency alert banners */}
      {emergencyAlerts.length > 0 && (
        <div className="space-y-2">
          {emergencyAlerts.map((alert) => (
            <div
              key={alert._id}
              className="bg-red-600 text-white rounded-xl p-4 flex items-start justify-between gap-3"
            >
              <div className="flex items-start gap-3">
                <div className="w-9 h-9 bg-white/20 rounded-xl flex items-center justify-center flex-shrink-0 mt-0.5">
                  <RiAlertLine size={18} className="text-white" />
                </div>
                <div>
                  <p className="font-black text-sm">Emergency Alert</p>
                  <p className="text-red-100 text-xs mt-0.5">
                    {alert.objective}
                  </p>
                </div>
              </div>
              <button
                onClick={() => handleDismissAlert(alert)}
                className="w-7 h-7 flex-shrink-0 flex items-center justify-center rounded-lg bg-white/20 hover:bg-white/30 transition"
              >
                <RiCloseLine size={15} className="text-white" />
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Welcome */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-black text-slate-800">
            Welcome back,{" "}
            <span className="text-primary">{user?.firstName || "User"}</span>
          </h1>
          <p className="text-slate-400 text-sm mt-0.5">
            Here&apos;s your donation overview
          </p>
        </div>
        {user?.bloodType && <MdBloodtype size={28} className="text-primary" />}
      </div>

      {/* Eligibility banners */}
      <div className="grid md:grid-cols-2 gap-4">
        {/* Blood eligibility */}
        <div className={`rounded-xl p-4 flex items-center gap-3 ${
          recordIncomplete
            ? 'bg-blue-50 border border-blue-100'
            : bloodEligible
              ? 'bg-green-50 border border-green-100'
              : 'bg-red-50 border border-red-100'
        }`}>
          <RiDropLine size={20} className={
            recordIncomplete ? 'text-blue-500' : bloodEligible ? 'text-green-600' : 'text-red-500'
          } />
          <div>
            <p className={`font-bold text-sm ${
              recordIncomplete ? 'text-blue-700' : bloodEligible ? 'text-green-700' : 'text-red-600'
            }`}>
              {recordIncomplete
                ? 'Blood Donation Eligibility'
                : bloodEligible
                  ? 'Eligible to Donate Blood'
                  : 'Not Eligible for Blood Donation'}
            </p>
            <p className="text-xs text-slate-500 mt-0.5">
              {recordIncomplete
                ? 'Your eligibility will be confirmed at the hospital on donation day.'
                : stats?.eligibility?.blood?.reason || ''}
            </p>
          </div>
        </div>

        {/* Plasma eligibility */}
        <div className={`rounded-xl p-4 flex items-center gap-3 ${
          recordIncomplete
            ? 'bg-blue-50 border border-blue-100'
            : plasmaEligible
              ? 'bg-purple-50 border border-purple-100'
              : 'bg-slate-50 border border-slate-100'
        }`}>
          <RiHeartPulseLine size={20} className={
            recordIncomplete ? 'text-blue-500' : plasmaEligible ? 'text-purple-600' : 'text-slate-400'
          } />
          <div>
            <p className={`font-bold text-sm ${
              recordIncomplete ? 'text-blue-700' : plasmaEligible ? 'text-purple-700' : 'text-slate-500'
            }`}>
              {recordIncomplete
                ? 'Plasma Donation Eligibility'
                : plasmaEligible
                  ? `Eligible for Plasma — up to ${stats?.eligibility?.plasma?.allowedVolumeML || ''}ml`
                  : 'Not Eligible for Plasma Donation'}
            </p>
            <p className="text-xs text-slate-500 mt-0.5">
              {recordIncomplete
                ? 'Your eligibility will be confirmed at the hospital on donation day.'
                : stats?.eligibility?.plasma?.reason || ''}
            </p>
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          icon={RiDropLine}
          label="Total Donations"
          value={stats?.donations?.total ?? 0}
          color="text-primary"
          bg="bg-red-50"
        />
        <StatCard
          icon={RiHeartPulseLine}
          label="Receive Requests"
          value={stats?.receiveRequests?.total ?? 0}
          color="text-[#8a30b0]"
          bg="bg-purple-50"
        />
        <StatCard
          icon={RiAlertLine}
          label="Pending Requests"
          value={
            (stats?.donations?.pending ?? 0) +
            (stats?.receiveRequests?.pending ?? 0)
          }
          color="text-orange-500"
          bg="bg-orange-50"
        />
        <StatCard
          icon={RiCalendarLine}
          label="Appointments"
          value={stats?.upcomingAppointments ?? 0}
          color="text-[#0060a8]"
          bg="bg-blue-50"
        />
      </div>

      {/* Quick actions */}
      <div>
        <h2 className="text-sm font-black text-slate-400 uppercase tracking-wider mb-3">
          Quick Actions
        </h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {[
            {
              label: "Donate Blood",
              to: "/requests/donate",
              color: "bg-gradient-to-r from-[#b7131a] to-[#db322f] text-white",
            },
            {
              label: "Donate Plasma",
              to: "/requests/donate",
              color: "bg-gradient-to-r from-[#8a30b0] to-[#a54dcc] text-white",
            },
            {
              label: "Request Blood",
              to: "/requests/receive",
              color: "bg-[#0060a8] text-white",
            },
            {
              label: "Book Appointment",
              to: "/appointments",
              color: "bg-slate-800 text-white",
            },
          ].map(({ label, to, color }) => (
            <Link
              key={label}
              to={to}
              className={`${color} rounded-xl p-4 font-bold text-sm flex items-center justify-between hover:opacity-90 transition-all hover:scale-[1.02]`}
            >
              {label} <RiArrowRightLine size={16} />
            </Link>
          ))}
        </div>
      </div>

      {/* Recent notifications */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-sm font-black text-slate-400 uppercase tracking-wider">
            Recent Activity
          </h2>
          <Link
            to="/notifications"
            className="text-xs text-primary font-bold hover:underline"
          >
            View All
          </Link>
        </div>
        <div className="bg-white rounded-xl shadow-sm border border-slate-100 divide-y divide-slate-50">
          {recentNotifications.length > 0 ? (
            recentNotifications.map((n) => (
              <NotificationCard key={n._id} notification={n} />
            ))
          ) : (
            <p className="text-center text-slate-400 text-sm py-8">
              No recent activity
            </p>
          )}
        </div>
      </div>
    </div>
  );
};

export default UserDashboard;
