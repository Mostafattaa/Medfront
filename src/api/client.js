import axios from "axios";
import useAuthStore from "../store/authStore";
import toast from "react-hot-toast";

const client = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL,
  headers: { "Content-Type": "application/json" },
});

// Attach token to every request
client.interceptors.request.use((config) => {
  const token = useAuthStore.getState().accessToken;
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Auto-refresh on 401
let isRefreshing = false;
let failedQueue = [];

const processQueue = (error, token = null) => {
  failedQueue.forEach((p) => (error ? p.reject(error) : p.resolve(token)));
  failedQueue = [];
};

client.interceptors.response.use(
  (res) => {
    console.log(`[API] ${res.config.method?.toUpperCase()} ${res.config.url}`, res.data)
    return res
  },
  async (error) => {
    const original = error.config;
    if (error.response?.status === 401 && !original._retry) {
      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject });
        })
          .then((token) => {
            original.headers.Authorization = `Bearer ${token}`;
            return client(original);
          })
          .catch((err) => Promise.reject(err));
      }

      original._retry = true;
      isRefreshing = true;

      const { refreshToken: storedRefreshToken, clearAuth, setAuth } = useAuthStore.getState();

      try {
        const { data } = await axios.post(
          `${import.meta.env.VITE_API_BASE_URL}/api/user/refresh-token`,
          { refreshToken: storedRefreshToken }
        );
        setAuth({ ...useAuthStore.getState(), accessToken: data.accessToken });
        processQueue(null, data.accessToken);
        original.headers.Authorization = `Bearer ${data.accessToken}`;
        return client(original);
      } catch (err) {
        processQueue(err, null);
        clearAuth();
        window.location.href = "/login";
        return Promise.reject(err);
      } finally {
        isRefreshing = false;
      }
    }
    // Show toast for non-401 errors
    const status = error.response?.status
    const msg = error.response?.data?.message
    console.error(`[API] ${error.config?.method?.toUpperCase()} ${error.config?.url} → ${status}`, error.response?.data)
    if (status === 403) toast.error(msg || 'Access denied')
    else if (status === 404) toast.error(msg || 'Not found')
    else if (status >= 500) toast.error('Server error — please try again')
    return Promise.reject(error);
  }
);

export default client;
