import { useState } from "react";
import { Link } from "react-router-dom";
import { useForm } from "react-hook-form";
import {
  RiHospitalLine,
  RiMailLine,
  RiLockLine,
  RiPhoneLine,
  RiDropLine,
  RiCloseCircleLine,
} from "react-icons/ri";
import { registerHospital } from "../../api/auth.api";
import MapPicker from "../../components/shared/MapPicker.jsx";
import toast from "react-hot-toast";

const HospitalRegisterPage = () => {
  const [loading, setLoading] = useState(false);
  const [hasBloodBank, setHasBloodBank] = useState("No");
  const [location, setLocation] = useState(null);
  const [done, setDone] = useState(false);
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm();

  const onSubmit = async (data) => {
    if (!location) return toast.error("Please select your location on the map");

    setLoading(true);
    try {
      const res = await registerHospital({
        ...data,
        hasBloodBank,
        address: location.address,
        location: {
          type: "Point",
          coordinates: location.coordinates,
        },
      });
      console.log("[HospitalRegister] response:", res.data);
      setDone(true);
    } catch (err) {
      console.error("[HospitalRegister] error:", err.response?.data);
      toast.error(err.response?.data?.message || "Registration failed");
    } finally {
      setLoading(false);
    }
  };

  if (done)
    return (
      <div className="min-h-screen bg-slate-50 font-sans flex items-center justify-center p-8">
        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-10 w-full max-w-md text-center">
          <div className="w-16 h-16 bg-blue-100 rounded-2xl flex items-center justify-center mx-auto mb-6">
            <RiHospitalLine size={32} className="text-[#0060a8]" />
          </div>
          <h2 className="text-2xl font-black text-slate-800 mb-3">
            Registration Submitted
          </h2>
          <p className="text-slate-500 mb-6 text-sm leading-relaxed">
            Your hospital account is currently pending administrative
            verification. You will be notified via email once approved.
          </p>
          <Link
            to="/login"
            className="inline-block bg-[#0060a8] text-white font-bold px-8 py-3 rounded-xl hover:bg-blue-800 transition"
          >
            Return to Login
          </Link>
        </div>
      </div>
    );

  return (
    <div className="min-h-screen flex font-sans">
      {/* Left panel - Hospital branding */}
      <div className="hidden lg:flex lg:w-1/2 bg-[#002f54] flex-col items-center justify-center p-12 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-[#0060a8]/30 rounded-full blur-3xl translate-x-1/2 -translate-y-1/2" />
        <div className="absolute bottom-0 left-0 w-64 h-64 bg-cyan-500/20 rounded-full blur-3xl -translate-x-1/2 translate-y-1/2" />

        <div className="relative z-10 text-center max-w-md">
          <div className="w-20 h-20 bg-white rounded-2xl flex items-center justify-center mx-auto mb-8 shadow-lg shadow-black/10">
            <RiHospitalLine size={40} className="text-[#0060a8]" />
          </div>
          <h1 className="text-4xl font-black text-white mb-4">
            MedBridge <span className="text-cyan-400">Partner</span>
          </h1>
          <p className="text-blue-100 text-lg mb-8 leading-relaxed">
            Join the national network of verified medical centers and blood
            banks.
          </p>
          <div className="bg-white/10 backdrop-blur-sm border border-white/10 rounded-xl p-4 inline-block">
            <p className="text-blue-100 text-sm flex items-center gap-2">
              <span className="text-xl">🛡️</span> Admin verification required
              after signup
            </p>
          </div>
        </div>
      </div>

      {/* Right panel - Form */}
      <div className="flex-1 flex items-center justify-center p-8 bg-slate-50 overflow-y-auto">
        <div className="w-full max-w-lg py-8">
          <div className="text-center lg:hidden mb-8">
            <Link to="/">
              <span className="text-2xl font-black text-primary">Med</span>
              <span className="text-2xl font-black text-slate-800">
                Bridge
              </span>{" "}
              Partner
            </Link>
          </div>

          <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-8">
            <div className="mb-8">
              <h2 className="text-2xl font-black text-slate-800 mb-2">
                Register Hospital
              </h2>
              <p className="text-slate-500 text-sm">
                Create an institutional partner account
              </p>
            </div>

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase mb-1.5">
                  Hospital Name
                </label>
                <div className="relative">
                  <RiHospitalLine
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                    size={18}
                  />
                  <input
                    {...register("name", { required: "Required" })}
                    placeholder="Cairo Medical Center"
                    className={`w-full pl-10 pr-3 py-3 rounded-xl border text-sm outline-none transition ${errors.name ? "border-red-400 focus:border-red-500" : "border-slate-200 focus:border-[#0060a8]"}`}
                  />
                </div>
                {errors.name && (
                  <p className="text-red-500 text-xs mt-1 font-semibold">
                    {errors.name.message}
                  </p>
                )}
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase mb-1.5">
                    Email
                  </label>
                  <div className="relative">
                    <RiMailLine
                      className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                      size={18}
                    />
                    <input
                      {...register("email", {
                        required: "Required",
                        pattern: {
                          value: /^\S+@\S+\.\S+$/,
                          message: "Invalid email",
                        },
                      })}
                      type="email"
                      placeholder="admin@hospital.com"
                      className={`w-full pl-10 pr-3 py-3 rounded-xl border text-sm outline-none transition ${errors.email ? "border-red-400 focus:border-red-500" : "border-slate-200 focus:border-[#0060a8]"}`}
                    />
                  </div>
                  {errors.email && (
                    <p className="text-red-500 text-xs mt-1 font-semibold">
                      {errors.email.message}
                    </p>
                  )}
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase mb-1.5">
                    Phone
                  </label>
                  <div className="relative">
                    <RiPhoneLine
                      className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                      size={18}
                    />
                    <input
                      {...register("phone")}
                      placeholder="01xxxxxxxxx"
                      className="w-full pl-10 pr-3 py-3 rounded-xl border border-slate-200 focus:border-[#0060a8] text-sm outline-none transition"
                    />
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase mb-1.5">
                  Password
                </label>
                <div className="relative">
                  <RiLockLine
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                    size={18}
                  />
                  <input
                    {...register("password", {
                      required: "Required",
                      minLength: { value: 8, message: "Min 8 chars" },
                    })}
                    type="password"
                    placeholder="••••••••"
                    className={`w-full pl-10 pr-3 py-3 rounded-xl border text-sm outline-none transition ${errors.password ? "border-red-400 focus:border-red-500" : "border-slate-200 focus:border-[#0060a8]"}`}
                  />
                </div>
                {errors.password && (
                  <p className="text-red-500 text-xs mt-1 font-semibold">
                    {errors.password.message}
                  </p>
                )}
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase mb-2">
                  Hospital Has Blood Bank?
                </label>
                <div className="flex gap-3">
                  {["Yes", "No"].map((v) => (
                    <button
                      key={v}
                      type="button"
                      onClick={() => setHasBloodBank(v)}
                      className={`flex-1 py-3 px-4 rounded-xl border-2 text-sm font-bold transition-all flex items-center justify-center gap-2 
                      ${
                        hasBloodBank === v
                          ? v === "Yes"
                            ? "border-red-500 bg-red-50 text-red-600 shadow-sm"
                            : "border-slate-500 bg-slate-50 text-slate-700 shadow-sm"
                          : "border-slate-200 bg-white text-slate-400 hover:border-slate-300 hover:bg-slate-50"
                      }`}
                    >
                      {v === "Yes" ? <RiDropLine size={18} /> : <RiCloseCircleLine size={18} />}
                      {v}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase mb-2">
                  Location
                </label>
                <div
                  className={`rounded-xl border ${!location ? "border-red-400 border-2" : "border-slate-200"} overflow-hidden focus-within:border-[#0060a8] transition-colors relative z-0`}
                >
                  <MapPicker location={location} onChange={setLocation} />
                </div>
                {!location && (
                  <p className="text-red-500 text-xs mt-1.5 font-semibold">
                    Please pinpoint your location on the map
                  </p>
                )}
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-[#0060a8] text-white font-bold py-3.5 rounded-xl hover:bg-blue-800 transition disabled:opacity-60 disabled:cursor-not-allowed mt-2 shadow-sm"
              >
                {loading ? "Submitting Application..." : "Register Hospital"}
              </button>
            </form>
          </div>

          <div className="mt-8 text-center space-y-3">
            <p className="text-sm text-slate-500">
              Already have a partner account?{" "}
              <Link
                to="/login"
                className="text-[#0060a8] font-bold hover:underline"
              >
                Sign in
              </Link>
            </p>
            <p className="text-sm text-slate-500">
              Want to donate instead?{" "}
              <Link
                to="/register"
                className="text-primary font-bold hover:underline"
              >
                User registration
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default HospitalRegisterPage;
