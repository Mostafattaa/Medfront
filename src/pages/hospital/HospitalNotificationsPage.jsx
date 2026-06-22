import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  getHospitalNotifications,
  markHospitalNotifRead,
} from "../../api/hospital.api";
import LoadingSpinner from "../../components/shared/LoadingSpinner.jsx";
import NotificationCard from "../../components/cards/NotificationCard.jsx";
import EmptyState from "../../components/shared/EmptyState.jsx";
import { RiBellLine, RiAlertLine } from "react-icons/ri";

const HospitalNotificationsPage = () => {
  const qc = useQueryClient();
  const { data, isLoading } = useQuery({
    queryKey: ["hospital-notifications"],
    queryFn: getHospitalNotifications,
    refetchInterval: 15000,
    refetchIntervalInBackground: false,
  });
  const notifications = Array.isArray(data?.data) ? data.data : [];

  const readMut = useMutation({
    mutationFn: markHospitalNotifRead,
    onSuccess: () => qc.invalidateQueries({ queryKey: ["hospital-notifications"] }),
  });

  if (isLoading) return <LoadingSpinner fullPage />;

  // Separate urgent/alert notifications from regular ones
  const urgentNotifs = notifications.filter(
    (n) => n.alertId || n.objective?.toLowerCase().includes("urgent"),
  );
  const regularNotifs = notifications.filter(
    (n) => !n.alertId && !n.objective?.toLowerCase().includes("urgent"),
  );

  return (
    <div className="max-w-2xl mx-auto space-y-4">
      <h1 className="text-2xl font-black text-slate-800">Notifications</h1>

      {/* Urgent/Alert notifications */}
      {urgentNotifs.length > 0 && (
        <div className="space-y-2">
          <h2 className="text-xs font-black text-red-500 uppercase tracking-wider flex items-center gap-1.5">
            <RiAlertLine size={13} /> Urgent Alerts
          </h2>
          <div className="bg-red-50 border border-red-200 rounded-xl divide-y divide-red-100">
            {urgentNotifs.map((n) => (
              <NotificationCard
                key={n._id}
                notification={n}
                onRead={(id) => readMut.mutate(id)}
              />
            ))}
          </div>
        </div>
      )}

      {/* Regular notifications */}
      {regularNotifs.length === 0 && urgentNotifs.length === 0 ? (
        <EmptyState
          icon={RiBellLine}
          title="No notifications"
          message="You're all caught up."
        />
      ) : (
        regularNotifs.length > 0 && (
          <div className="bg-white rounded-xl shadow-sm border border-slate-100 divide-y divide-slate-50">
            {regularNotifs.map((n) => (
              <NotificationCard
                key={n._id}
                notification={n}
                onRead={(id) => readMut.mutate(id)}
              />
            ))}
          </div>
        )
      )}
    </div>
  );
};

export default HospitalNotificationsPage;
