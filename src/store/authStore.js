import { create } from "zustand";
import { persist } from "zustand/middleware";

const useAuthStore = create(
  persist(
    (set) => ({
      accessToken: null,
      refreshToken: null,
      user: null,
      role: null, // "User" | "Hospital" | "Admin"

      setAuth: (data) =>
        set({
          accessToken: data.accessToken,
          refreshToken: data.refreshToken,
          user: data.user,
          role: data.role,
          hasMedicalRecord:
            data.hasMedicalRecord ?? data.user?.hasMedicalRecord ?? false,
        }),

      clearAuth: () =>
        set({ accessToken: null, refreshToken: null, user: null, role: null, hasMedicalRecord: false }),
    }),
    { name: "medbridge-auth" },
  ),
);

export default useAuthStore;
