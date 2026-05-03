import { useState, useRef, useEffect } from "react";
import { useNavigate, useLocation, Link } from "react-router-dom";
import { useForm } from "react-hook-form";
import { RiLockLine, RiEyeLine, RiEyeOffLine, RiShieldKeyholeLine } from "react-icons/ri";
import { resetPassword } from "../../api/auth.api";
import Navbar from "../../components/layout/Navbar.jsx";
import toast from "react-hot-toast";

const ResetPasswordPage = () => {
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [otp, setOtp] = useState(["", "", "", "", "", ""]);
  const inputs = useRef([]);
  
  const { state } = useLocation();
  const email = state?.email;
  const navigate = useNavigate();
  
  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm();

  useEffect(() => {
    if (!email) {
      toast.error("Session expired. Please try again.");
      navigate("/forgot-password", { replace: true });
    }
  }, [email, navigate]);

  // Handle OTP changes
  const handleOtpChange = (val, idx) => {
    if (!/^\d*$/.test(val)) return;
    const next = [...otp];
    next[idx] = val.slice(-1);
    setOtp(next);
    
    // Sync with React Hook Form
    setValue("otp", next.join(""), { shouldValidate: true });
    
    if (val && idx < 5) inputs.current[idx + 1]?.focus();
  };

  const handleOtpKeyDown = (e, idx) => {
    if (e.key === "Backspace" && !otp[idx] && idx > 0) {
      inputs.current[idx - 1]?.focus();
    }
  };

  const handleOtpPaste = (e) => {
    const data = e.clipboardData.getData("text");
    if (!/^\d+$/.test(data)) return;

    const digits = data.split("").slice(0, 6);
    const next = [...otp];
    digits.forEach((digit, i) => {
      next[i] = digit;
    });
    setOtp(next);
    setValue("otp", next.join(""), { shouldValidate: true });

    const focusIdx = digits.length >= 6 ? 5 : digits.length;
    inputs.current[focusIdx]?.focus();
  };

  const onSubmit = async (data) => {
    const code = otp.join("");
    if (code.length < 6) return toast.error("Please enter the 6-digit OTP");
    
    if (data.password !== data.confirmPassword)
      return toast.error("Passwords do not match");
    setLoading(true);
    try {
      await resetPassword({ email, otp: code, newPassword: data.password });
      toast.success("Password reset successfully!");
      navigate("/login");
    } catch (err) {
      toast.error(err.response?.data?.message || "Reset failed");
    } finally {
      setLoading(false);
    }
  };

  if (!email) return null;

  return (
    <div className="min-h-screen bg-gray-50 font-sans">
      <Navbar />
      <div className="flex items-center justify-center p-8 min-h-[calc(100vh-4rem)]">
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-10 w-full max-w-md">
          <div className="w-16 h-16 bg-red-100 rounded-2xl flex items-center justify-center mx-auto mb-6">
            <RiLockLine size={32} className="text-primary" />
          </div>
          <h2 className="text-2xl font-black text-gray-900 mb-2 text-center">
            Reset Password
          </h2>
          <p className="text-gray-500 text-sm mb-8 text-center">
            Enter the 6-digit code sent to <span className="font-semibold text-gray-700">{email}</span>
          </p>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            {/* Segmented OTP Field */}
            <div>
              <label className="block text-center text-sm font-semibold text-gray-700 mb-4">
                Verification Code
              </label>
              <div className="flex justify-between gap-2">
                {otp.map((digit, i) => (
                  <input
                    key={i}
                    ref={(el) => (inputs.current[i] = el)}
                    value={digit}
                    onChange={(e) => handleOtpChange(e.target.value, i)}
                    onKeyDown={(e) => handleOtpKeyDown(e, i)}
                    onPaste={handleOtpPaste}
                    maxLength={1}
                    inputMode="numeric"
                    className={`w-12 h-14 text-center text-xl font-black border-2 rounded-xl outline-none transition ${
                      errors.otp ? "border-red-400" : "border-gray-200 focus:border-primary"
                    }`}
                  />
                ))}
              </div>
              <input type="hidden" {...register("otp", { required: "OTP is required", minLength: 6 })} />
              {errors.otp && (
                <p className="text-red-500 text-center text-xs mt-3">Please enter full 6-digit code</p>
              )}
            </div>

            <div className="space-y-4">
              {/* New Password Field */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                  New Password
                </label>
                <div className="relative">
                  <RiLockLine
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                    size={16}
                  />
                  <input
                    {...register("password", {
                      required: "Required",
                      minLength: { value: 8, message: "Min 8 characters" },
                    })}
                    type={showPass ? "text" : "password"}
                    placeholder="••••••••"
                    className={`w-full pl-9 pr-10 py-3 rounded-xl border text-sm outline-none transition ${errors.password ? "border-red-400" : "border-gray-200 focus:border-primary"}`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPass(!showPass)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400"
                  >
                    {showPass ? <RiEyeOffLine size={16} /> : <RiEyeLine size={16} />}
                  </button>
                </div>
                {errors.password && (
                  <p className="text-red-500 text-xs mt-1">{errors.password.message}</p>
                )}
              </div>

              {/* Confirm Password Field */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                  Confirm Password
                </label>
                <div className="relative">
                  <RiLockLine
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                    size={16}
                  />
                  <input
                    {...register("confirmPassword", { required: "Required" })}
                    type="password"
                    placeholder="••••••••"
                    className="w-full pl-9 pr-3 py-3 rounded-xl border border-gray-200 focus:border-primary text-sm outline-none transition"
                  />
                </div>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-primary text-white font-bold py-3 rounded-xl hover:bg-red-700 transition disabled:opacity-60"
            >
              {loading ? "Resetting..." : "Reset Password"}
            </button>
          </form>
          <Link
            to="/login"
            className="block text-center text-sm text-gray-500 mt-6 hover:text-gray-700"
          >
            Back to Login
          </Link>
        </div>
      </div>
    </div>
  );
};

export default ResetPasswordPage;
