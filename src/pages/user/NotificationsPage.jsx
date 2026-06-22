import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  getNotifications,
  markNotifRead,
  markAllNotifsRead,
} from "../../api/user.api";
import useNotificationStore from "../../store/notificationStore";
import LoadingSpinner from "../../components/shared/LoadingSpinner.jsx";
import NotificationCard from "../../components/cards/NotificationCard.jsx";
import EmptyState from "../../components/shared/EmptyState.jsx";
import { RiBellLine, RiCheckDoubleLine } from "react-icons/ri";
import toast from "react-hot-toast";
import { useEffect, useMemo } from "react";

const NotificationsPage = () => {
  const qc = useQueryClient();
  const { setNotifications, markRead, markAllRead } = useNotificationStore();

  const { data, isLoading } = useQuery({
    queryKey: ["notifications"],
    queryFn: getNotifications,
    refetchInterval: 15000,
    refetchIntervalInBackground: false,
  });
  const notifications = useMemo(() => data?.data || [], [data?.data]);

  useEffect(() => {
    if (notifications.length) setNotifications(notifications);
  }, [notifications, setNotifications]);

  const readMut = useMutation({
    mutationFn: markNotifRead,
    onSuccess: (_, id) => {
      markRead(id);
      qc.invalidateQueries({ queryKey: ["notifications"] });
    },
  });

  const readAllMut = useMutation({
    mutationFn: markAllNotifsRead,
    onSuccess: () => {
      markAllRead();
      qc.invalidateQueries({ queryKey: ["notifications"] });
      toast.success("All marked as read");
    },
  });

  if (isLoading) return <LoadingSpinner fullPage />;

  const unread = notifications.filter((n) => !n.isRead).length;

  return (
    <div className="max-w-2xl mx-auto space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-black text-slate-800">Notifications</h1>
          {unread > 0 && (
            <p className="text-xs text-slate-400 mt-0.5">{unread} unread</p>
          )}
        </div>
        {unread > 0 && (
          <button
            onClick={() => readAllMut.mutate()}
            className="flex items-center gap-1.5 text-sm font-bold text-primary hover:underline"
          >
            <RiCheckDoubleLine size={16} /> Mark all read
          </button>
        )}
      </div>

      {notifications.length === 0 ? (
        <EmptyState
          icon={RiBellLine}
          title="You're all caught up"
          message="No notifications yet."
        />
      ) : (
        <div className="bg-white rounded-xl shadow-sm border border-slate-100 divide-y divide-slate-50">
          {notifications.map((n) => (
            <NotificationCard
              key={n._id}
              notification={n}
              onRead={(id) => readMut.mutate(id)}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default NotificationsPage;
