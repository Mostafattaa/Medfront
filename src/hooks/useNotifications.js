import { useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { getNotifications } from "../api/user.api";
import useNotificationStore from "../store/notificationStore";
import useAuthStore from "../store/authStore";

const useNotifications = () => {
  const { role, accessToken } = useAuthStore();
  const { setNotifications, unreadCount } = useNotificationStore();

  const { data } = useQuery({
    queryKey: ["notifications-poll"],
    queryFn: getNotifications,
    enabled: !!accessToken && role === "User",
    refetchInterval: 30000, // poll every 30s
  });

  useEffect(() => {
    if (data?.data) setNotifications(data.data);
  }, [data, setNotifications]);

  return { unreadCount };
};

export default useNotifications;
