import { useState } from "react";
import { Link } from "react-router-dom";
import { useForm } from "react-hook-form";
import { RiLockLine, RiMailLine } from "react-icons/ri";
import { forgotPassword } from "../../api/auth.api";
import Navbar from "../../components/layout/Navbar.jsx";
import toast from "react-hot-toast";

const ForgotPasswordPage = () => {
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm();

  const onSubmit = async (data) => {
    setLoading(true);
    try {
      await forgotPassword(data);
      setSent(true);
    } catch (err) {
      toast.error(err.response?.data?.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 font-sans">
      <Navbar />
      <div className="flex items-center justify-center p-8 min-h-[calc(100vh-4rem)]">
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-10 w-full max-w-md text-center">
          <div className="w-16 h-16 bg-red-100 rounded-2xl flex items-center justify-center mx-auto mb-6">
            <RiLockLine size={32} className="text-primary" />
          </div>

          {sent ? (
            <>
              <h2 className="text-2xl font-black text-gray-900 mb-2">
                Check Your Inbox
              </h2>
              <p className="text-gray-500 text-sm mb-6">
                We&apos;ve sent a password reset link to your email address.
              </p>
              <Link
                to="/login"
                className="text-primary font-semibold hover:underline text-sm"
              >
                Back to Login
              </Link>
            </>
          ) : (
            <>
              <h2 className="text-2xl font-black text-gray-900 mb-2">
                Forgot Password?
              </h2>
              <p className="text-gray-500 text-sm mb-8">
                Enter your email and we&apos;ll send you a reset link.
              </p>
              <form
                onSubmit={handleSubmit(onSubmit)}
                className="space-y-4 text-left"
              >
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                    Email
                  </label>
                  <div className="relative">
                    <RiMailLine
                      className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                      size={16}
                    />
                    <input
                      {...register("email", { required: "Email is required" })}
                      type="email"
                      placeholder="you@example.com"
                      className={`w-full pl-9 pr-3 py-3 rounded-xl border text-sm outline-none transition ${errors.email ? "border-red-400" : "border-gray-200 focus:border-primary"}`}
                    />
                  </div>
                  {errors.email && (
                    <p className="text-red-500 text-xs mt-1">
                      {errors.email.message}
                    </p>
                  )}
                </div>
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-primary text-white font-bold py-3 rounded-xl hover:bg-red-700 transition disabled:opacity-60"
                >
                  {loading ? "Sending..." : "Send Reset Link"}
                </button>
              </form>
              <Link
                to="/login"
                className="block text-center text-sm text-gray-500 mt-4 hover:text-gray-700"
              >
                Back to Login
              </Link>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default ForgotPasswordPage;
