import client from "./client";

export const loginUser = (data) => client.post("/api/user/login", data);
export const loginHospital = (data) => client.post("/api/hospital/login", data);
export const registerUser = (data) => client.post("/api/user/register", data);
export const registerHospital = (data) => client.post("/api/hospital/register", data);
export const verifyEmail = (data) => client.post("/api/user/verify-email", data);
export const resendOtp = (data) => client.post("/api/user/resend-otp", data);
export const refreshToken = (data) => client.post("/api/user/refresh-token", data);
export const forgotPassword = (data) => client.post("/api/user/forgot-password", data);
export const resetPassword = (data) => client.post("/api/user/reset-password", data);
export const logoutUser = () => client.post("/api/user/logout");
export const logoutHospital = () => client.post("/api/hospital/logout");
