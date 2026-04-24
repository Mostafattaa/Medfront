import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import {
  RiMailLine,
  RiLockLine,
  RiEyeLine,
  RiEyeOffLine,
} from "react-icons/ri";
import { MdBloodtype } from "react-icons/md";
import { loginUser, loginHospital } from "../../api/auth.api";
import { updateFcmToken } from "../../api/user.api";
import { requestFCMToken } from "../../firebase";
import useAuthStore from "../../store/authStore";
import toast from "react-hot-toast";

const LoginPage = () => {
  const [tab, setTab] = useState("user");
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const { setAuth } = useAuthStore();
  const navigate = useNavigate();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm();

  const onSubmit = async (data) => {
    setLoading(true);
    try {
      const fn = tab === "user" ? loginUser : loginHospital;
      const res = await fn(data);
      console.log("[Login] response:", res.data);
      
      // User login: { status: "success", data: { ...user, accessToken } }
      // Hospital login: { hospital: {...}, accessToken, refreshToken }
      const responseData = res.data.data || res.data;
      const { accessToken, refreshToken, ...userData } = responseData;
      
      const entity = userData.hospital || userData;
      const role = tab === "hospital" ? "Hospital" : (userData.role || entity.role || "User");
      
      setAuth({ 
        accessToken, 
        refreshToken: refreshToken || null, 
        user: entity, 
        role 
      });

      // FCM token
      if (tab === "user") {
        const fcmToken = await requestFCMToken();
        if (fcmToken) await updateFcmToken({ fcmToken }).catch(() => {});
      }

      const redirectMap = {
        User: "/dashboard",
        Admin: "/admin/dashboard",
        Hospital: "/hospital/dashboard",
      };
      
      if (role === "User" && !entity.hasMedicalRecord) {
        navigate("/medical-record");
      } else {
        navigate(redirectMap[role] || "/dashboard");
      }
      
      toast.success(`Welcome back, ${entity?.firstName || entity?.name || "User"}!`);
    } catch (err) {
      console.error("[Login] error:", err.response?.data);
      const msg = err.response?.data?.message || "Login failed — check your credentials";
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex font-sans">
      {/* Left branding panel */}
      <div className="hidden lg:flex lg:w-1/2 bg-[#1a1a2e] flex-col items-center justify-center p-12 relative overflow-hidden">
        <div className="absolute bottom-0 left-0 w-64 h-64 bg-primary/20 rounded-full blur-3xl -translate-x-1/2 translate-y-1/2" />
        <div className="relative z-10 text-center">
          <div className="w-20 h-20 bg-white rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-sm">
            <MdBloodtype size={40} className="text-primary" />
          </div>
          <h1 className="text-4xl font-black text-white mb-3">
            <span className="text-primary">Med</span>Bridge
          </h1>
          <p className="text-gray-400 text-lg">Bridge the Gap. Save a Life.</p>
          <div className="mt-12 space-y-4 text-left">
            {[
              "Blockchain-verified donations",
              "Real-time hospital matching",
              "Blood & plasma eligibility tracking",
            ].map((f) => (
              <div key={f} className="flex items-center gap-3">
                <div className="w-5 h-5 bg-primary/20 rounded-full flex items-center justify-center flex-shrink-0">
                  <div className="w-2 h-2 bg-primary rounded-full" />
                </div>
                <span className="text-gray-300 text-sm">{f}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Right form */}
      <div className="flex-1 flex items-center justify-center p-8 bg-gray-50">
        <div className="w-full max-w-md">
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8">
            <h2 className="text-2xl font-black text-gray-900 mb-2">
              Welcome back
            </h2>
            <p className="text-gray-500 text-sm mb-6">
              Sign in to your MedBridge account
            </p>

            {/* Tab */}
            <div className="flex bg-gray-100 rounded-xl p-1 mb-6">
              {[
                ["user", "User"],
                ["hospital", "Hospital"],
              ].map(([val, label]) => (
                <button
                  key={val}
                  onClick={() => setTab(val)}
                  className={`flex-1 py-2 rounded-lg text-sm font-semibold transition ${tab === val ? "bg-white text-primary shadow-sm" : "text-gray-500 hover:text-gray-700"}`}
                >
                  {label}
                </button>
              ))}
            </div>

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                  Email
                </label>
                <div className="relative">
                  <RiMailLine
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                    size={18}
                  />
                  <input
                    {...register("email", { required: "Email is required" })}
                    type="email"
                    placeholder="you@example.com"
                    className={`w-full pl-10 pr-4 py-3 rounded-xl border text-sm outline-none transition ${errors.email ? "border-red-400 bg-red-50" : "border-gray-200 focus:border-primary"}`}
                  />
                </div>
                {errors.email && (
                  <p className="text-red-500 text-xs mt-1">
                    {errors.email.message}
                  </p>
                )}
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-sm font-semibold text-gray-700">
                    Password
                  </label>
                  <Link
                    to="/forgot-password"
                    className="text-xs text-primary font-medium hover:underline"
                  >
                    Forgot password?
                  </Link>
                </div>
                <div className="relative">
                  <RiLockLine
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                    size={18}
                  />
                  <input
                    {...register("password", {
                      required: "Password is required",
                    })}
                    type={showPass ? "text" : "password"}
                    placeholder="••••••••"
                    className={`w-full pl-10 pr-10 py-3 rounded-xl border text-sm outline-none transition ${errors.password ? "border-red-400 bg-red-50" : "border-gray-200 focus:border-primary"}`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPass(!showPass)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                  >
                    {showPass ? (
                      <RiEyeOffLine size={18} />
                    ) : (
                      <RiEyeLine size={18} />
                    )}
                  </button>
                </div>
                {errors.password && (
                  <p className="text-red-500 text-xs mt-1">
                    {errors.password.message}
                  </p>
                )}
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-primary text-white font-bold py-3 rounded-xl hover:bg-red-700 transition disabled:opacity-60 disabled:cursor-not-allowed mt-2"
              >
                {loading ? "Signing in..." : "Sign In"}
              </button>
            </form>

            <div className="flex items-center gap-3 my-6">
              <div className="flex-1 h-px bg-gray-100" />
              <span className="text-xs text-gray-400">or</span>
              <div className="flex-1 h-px bg-gray-100" />
            </div>

            <p className="text-center text-sm text-gray-500">
              Don&apos;t have an account?{" "}
              <Link
                to="/register"
                className="text-primary font-semibold hover:underline"
              >
                Register
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
