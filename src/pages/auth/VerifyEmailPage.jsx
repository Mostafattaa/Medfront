import { useState, useRef, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { RiMailLine } from "react-icons/ri";
import { verifyEmail, resendOtp } from "../../api/auth.api";
import Navbar from "../../components/layout/Navbar.jsx";
import toast from "react-hot-toast";

const VerifyEmailPage = () => {
  const [otp, setOtp] = useState(["", "", "", "", "", ""]);
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [countdown, setCountdown] = useState(600);
  const inputs = useRef([]);
  const navigate = useNavigate();
  const location = useLocation();
  const email = location.state?.email || "";

  useEffect(() => {
    const timer = setInterval(
      () => setCountdown((c) => (c > 0 ? c - 1 : 0)),
      1000,
    );
    return () => clearInterval(timer);
  }, []);

  const handleChange = (val, idx) => {
    if (!/^\d*$/.test(val)) return;
    const next = [...otp];
    next[idx] = val.slice(-1);
    setOtp(next);
    if (val && idx < 5) inputs.current[idx + 1]?.focus();
  };

  const handleKeyDown = (e, idx) => {
    if (e.key === "Backspace" && !otp[idx] && idx > 0)
      inputs.current[idx - 1]?.focus();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const code = otp.join("");
    if (code.length < 6) return toast.error("Enter the 6-digit code");
    if (!email) return toast.error("Email not found. Please register again.");
    setLoading(true);
    try {
      const res = await verifyEmail({ email, otp: code });
      console.log("[VerifyEmail] response:", res.data);
      toast.success("Email verified! You can now log in.");
      navigate("/login");
    } catch (err) {
      console.error("[VerifyEmail] error:", err.response?.data);
      toast.error(err.response?.data?.message || "Invalid or expired code");
    } finally {
      setLoading(false);
    }
  };

  const handlePaste = (e) => {
    const data = e.clipboardData.getData("text");
    if (!/^\d+$/.test(data)) return;

    const digits = data.split("").slice(0, 6);
    const next = [...otp];
    digits.forEach((digit, i) => {
      next[i] = digit;
    });
    setOtp(next);

    // Focus last filled or next empty
    const focusIdx = digits.length >= 6 ? 5 : digits.length;
    inputs.current[focusIdx]?.focus();
  };

  const handleResend = async () => {
    if (!email) return toast.error("Email not found");
    setResending(true);
    try {
      await resendOtp({ email });
      toast.success("New verification code sent!");
      setCountdown(600);
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to resend code");
    } finally {
      setResending(false);
    }
  };

  const mins = String(Math.floor(countdown / 60)).padStart(2, "0");
  const secs = String(countdown % 60).padStart(2, "0");

  return (
    <div className="min-h-screen bg-gray-50 font-sans">
      <Navbar />
      <div className="flex items-center justify-center p-8 min-h-[calc(100vh-4rem)]">
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-10 w-full max-w-md text-center">
          <div className="w-16 h-16 bg-red-100 rounded-2xl flex items-center justify-center mx-auto mb-6">
            <RiMailLine size={32} className="text-primary" />
          </div>
          <h2 className="text-2xl font-black text-gray-900 mb-2">
            Check Your Email
          </h2>
          <p className="text-gray-500 text-sm mb-8">
            We sent a 6-digit verification code to{" "}
            {email ? (
              <span className="font-semibold text-gray-700">{email}</span>
            ) : (
              "your email address"
            )}
          </p>

          <form onSubmit={handleSubmit}>
            <div className="flex justify-center gap-3 mb-6">
              {otp.map((digit, i) => (
                <input
                  key={i}
                  ref={(el) => (inputs.current[i] = el)}
                  value={digit}
                  onChange={(e) => handleChange(e.target.value, i)}
                  onKeyDown={(e) => handleKeyDown(e, i)}
                  onPaste={handlePaste}
                  maxLength={1}
                  inputMode="numeric"
                  className="w-12 h-14 text-center text-xl font-black border-2 rounded-xl outline-none transition focus:border-primary border-gray-200"
                />
              ))}
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-primary text-white font-bold py-3 rounded-xl hover:bg-red-700 transition disabled:opacity-60 mb-4"
            >
              {loading ? "Verifying..." : "Verify Email"}
            </button>
          </form>

          <p className="text-sm text-gray-400">
            {countdown > 0 ? (
              <>
                Resend code in{" "}
                <span className="font-bold text-gray-600">
                  {mins}:{secs}
                </span>
              </>
            ) : (
              <button
                className="text-primary font-semibold hover:underline disabled:opacity-50"
                onClick={handleResend}
                disabled={resending}
              >
                {resending ? "Resending..." : "Resend code"}
              </button>
            )}
          </p>
        </div>
      </div>
    </div>
  );
};

export default VerifyEmailPage;
