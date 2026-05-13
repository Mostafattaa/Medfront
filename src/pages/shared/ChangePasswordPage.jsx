import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { useForm, useWatch } from "react-hook-form";
import { changePassword } from "../../api/user.api";
import { changePasswordHospital } from "../../api/hospital.api";
import useAuthStore from "../../store/authStore";
import toast from "react-hot-toast";
import {
  RiLockPasswordLine,
  RiEyeLine,
  RiEyeOffLine,
  RiShieldCheckLine,
  RiCheckboxCircleLine,
} from "react-icons/ri";

// ─── Role-specific accent colours ────────────────────────────────────────────
const ROLE_STYLE = {
  User: {
    gradient: "from-red-500 to-rose-600",
    iconBg: "bg-red-50",
    iconColor: "text-red-500",
    border: "focus:border-red-400 focus:ring-red-100",
    btn: "bg-gradient-to-r from-red-500 to-rose-600 hover:from-red-600 hover:to-rose-700",
    badge: "bg-red-50 text-red-700 border-red-100",
    tip: "bg-red-50 border-red-100",
    tipText: "text-red-600",
    dot: "bg-red-400",
  },
  Hospital: {
    gradient: "from-blue-500 to-cyan-600",
    iconBg: "bg-blue-50",
    iconColor: "text-blue-500",
    border: "focus:border-blue-400 focus:ring-blue-100",
    btn: "bg-gradient-to-r from-blue-500 to-cyan-600 hover:from-blue-600 hover:to-cyan-700",
    badge: "bg-blue-50 text-blue-700 border-blue-100",
    tip: "bg-blue-50 border-blue-100",
    tipText: "text-blue-600",
    dot: "bg-blue-400",
  },
  Admin: {
    gradient: "from-violet-500 to-purple-600",
    iconBg: "bg-violet-50",
    iconColor: "text-violet-500",
    border: "focus:border-violet-400 focus:ring-violet-100",
    btn: "bg-gradient-to-r from-violet-500 to-purple-600 hover:from-violet-600 hover:to-purple-700",
    badge: "bg-violet-50 text-violet-700 border-violet-100",
    tip: "bg-violet-50 border-violet-100",
    tipText: "text-violet-600",
    dot: "bg-violet-400",
  },
};

// ─── Password strength checker ────────────────────────────────────────────────
function getStrength(pwd) {
  if (!pwd) return { label: "", width: "0%", color: "bg-slate-200" };
  let score = 0;
  if (pwd.length >= 8) score++;
  if (pwd.length >= 12) score++;
  if (/[A-Z]/.test(pwd)) score++;
  if (/[0-9]/.test(pwd)) score++;
  if (/[^A-Za-z0-9]/.test(pwd)) score++;

  if (score <= 1) return { label: "Weak", width: "25%", color: "bg-red-400" };
  if (score <= 2) return { label: "Fair", width: "50%", color: "bg-amber-400" };
  if (score <= 3) return { label: "Good", width: "75%", color: "bg-blue-400" };
  return { label: "Strong", width: "100%", color: "bg-green-500" };
}

// ─── Eye-toggle input ─────────────────────────────────────────────────────────
function PasswordInput({ id, label, registration, error, borderClass, hint }) {
  const [show, setShow] = useState(false);
  return (
    <div>
      <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5">
        {label}
      </label>
      <div className="relative">
        <RiLockPasswordLine
          size={16}
          className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
        />
        <input
          id={id}
          type={show ? "text" : "password"}
          {...registration}
          placeholder="••••••••"
          className={`w-full pl-9 pr-10 py-2.5 rounded-xl border border-slate-200 outline-none text-sm transition ring-2 ring-transparent ${borderClass} ${
            error ? "border-red-300 ring-red-100" : ""
          }`}
        />
        <button
          type="button"
          onClick={() => setShow((s) => !s)}
          className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition"
          tabIndex={-1}
          aria-label={show ? "Hide password" : "Show password"}
        >
          {show ? <RiEyeOffLine size={16} /> : <RiEyeLine size={16} />}
        </button>
      </div>
      {error && (
        <p className="text-xs text-red-500 mt-1 font-medium">{error.message}</p>
      )}
      {hint && !error && (
        <p className="text-xs text-slate-400 mt-1">{hint}</p>
      )}
    </div>
  );
}

// ─── Main page ────────────────────────────────────────────────────────────────
export default function ChangePasswordPage() {
  const { role } = useAuthStore();
  const style = ROLE_STYLE[role] || ROLE_STYLE.User;

  const {
    register,
    handleSubmit,
    reset,
    control,
    formState: { errors },
  } = useForm();

  const newPasswordValue = useWatch({
    control,
    name: "newPassword",
    defaultValue: "",
  });
  const strength = getStrength(newPasswordValue);

  const mutFn = role === "Hospital" ? changePasswordHospital : changePassword;

  const mut = useMutation({
    mutationFn: mutFn,
    onSuccess: () => {
      toast.success("Password changed successfully! 🔐");
      reset();
    },
    onError: (err) => {
      const msg =
        err?.response?.data?.message || "Failed to change password. Try again.";
      toast.error(msg);
    },
  });

  const onSubmit = ({ currentPassword, newPassword }) => {
    mut.mutate({ currentPassword, newPassword });
  };

  const tips = [
    "At least 8 characters long",
    "Mix of uppercase & lowercase letters",
    "Include numbers and special characters",
    "Avoid reusing old passwords",
  ];

  return (
    <div className="max-w-2xl mx-auto px-4 pb-12 space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3">
        <div className={`w-10 h-10 rounded-2xl ${style.iconBg} flex items-center justify-center`}>
          <RiLockPasswordLine size={20} className={style.iconColor} />
        </div>
        <div>
          <h1 className="text-2xl font-black text-slate-800">Change Password</h1>
          <p className="text-sm text-slate-400 mt-0.5">
            Keep your account secure with a strong password
          </p>
        </div>
      </div>

      <div className="grid md:grid-cols-5 gap-6">
        {/* ─── Form card ─── */}
        <div className="md:col-span-3 bg-white rounded-2xl shadow-sm border border-slate-100 p-6 space-y-5">
          {/* Gradient top bar */}
          <div className={`h-1 w-full rounded-full bg-gradient-to-r ${style.gradient} opacity-60`} />

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            {/* Current password */}
            <PasswordInput
              id="currentPassword"
              label="Current Password"
              borderClass={style.border}
              registration={register("currentPassword", {
                required: "Current password is required",
              })}
              error={errors.currentPassword}
            />

            {/* New password */}
            <div className="space-y-1.5">
              <PasswordInput
                id="newPassword"
                label="New Password"
                borderClass={style.border}
                registration={register("newPassword", {
                  required: "New password is required",
                  minLength: {
                    value: 8,
                    message: "Must be at least 8 characters",
                  },
                })}
                error={errors.newPassword}
                hint="Minimum 8 characters"
              />

              {/* Strength bar */}
              {newPasswordValue && (
                <div className="space-y-1 pt-1">
                  <div className="flex justify-between items-center">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                      Strength
                    </span>
                    <span
                      className={`text-[10px] font-black uppercase tracking-wider ${
                        strength.label === "Strong"
                          ? "text-green-600"
                          : strength.label === "Good"
                          ? "text-blue-600"
                          : strength.label === "Fair"
                          ? "text-amber-600"
                          : "text-red-500"
                      }`}
                    >
                      {strength.label}
                    </span>
                  </div>
                  <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${strength.color}`}
                      style={{ width: strength.width }}
                    />
                  </div>
                </div>
              )}
            </div>

            {/* Confirm password */}
            <PasswordInput
              id="confirmPassword"
              label="Confirm New Password"
              borderClass={style.border}
              registration={register("confirmPassword", {
                required: "Please confirm your new password",
                validate: (val) =>
                  val === newPasswordValue || "Passwords do not match",
              })}
              error={errors.confirmPassword}
            />

            {/* Submit */}
            <button
              type="submit"
              disabled={mut.isPending}
              className={`w-full flex items-center justify-center gap-2 text-white font-bold py-3 rounded-xl transition disabled:opacity-60 shadow-md hover:shadow-lg active:scale-[0.98] ${style.btn}`}
            >
              <RiShieldCheckLine size={18} />
              {mut.isPending ? "Updating..." : "Update Password"}
            </button>
          </form>
        </div>

        {/* ─── Tips card ─── */}
        <div className="md:col-span-2 space-y-4">
          <div className={`rounded-2xl border p-5 ${style.tip}`}>
            <h3 className={`text-sm font-black mb-3 ${style.tipText}`}>
              🔐 Password Tips
            </h3>
            <ul className="space-y-2.5">
              {tips.map((tip, i) => (
                <li key={i} className="flex items-start gap-2">
                  <RiCheckboxCircleLine
                    size={14}
                    className={`mt-0.5 flex-shrink-0 ${style.tipText}`}
                  />
                  <span className="text-xs text-slate-600 leading-snug">{tip}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-2xl border border-amber-100 bg-amber-50 p-5">
            <h3 className="text-sm font-black text-amber-700 mb-2">⚠️ Security Notice</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              After changing your password, all other active sessions will remain valid until they expire. For maximum security, log out from other devices manually.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
