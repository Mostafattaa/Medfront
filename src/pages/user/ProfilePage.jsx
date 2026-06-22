import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useForm, useWatch } from "react-hook-form";
import { getProfile, updateProfile, uploadAvatar } from "../../api/user.api";
import useAuthStore from "../../store/authStore";
import LoadingSpinner from "../../components/shared/LoadingSpinner.jsx";
import {
  RiUserLine,
  RiCameraLine,
  RiSaveLine,
  RiMapPinLine,
  RiNotification3Line,
} from "react-icons/ri";
import { MdBloodtype } from "react-icons/md";
import toast from "react-hot-toast";
import { useDropzone } from "react-dropzone";
import MapPicker from "../../components/shared/MapPicker";

const ProfilePage = () => {
  const {
    setAuth,
    user: storeUser,
    accessToken,
    refreshToken,
    role,
  } = useAuthStore();
  const qc = useQueryClient();
  const [isAvailable, setIsAvailable] = useState(
    storeUser?.isAvailable ?? true,
  );

  const { data, isLoading } = useQuery({
    queryKey: ["profile"],
    queryFn: getProfile,
  });
  const user = data?.data || storeUser;

  const { register, handleSubmit, setValue, control } = useForm({
    values: {
      firstName: user?.firstName,
      lastName: user?.lastName,
      phone: user?.phone,
      age: user?.age,
      gender: user?.gender,
      location: user?.location || {
        type: "Point",
        coordinates: [31.2357, 30.0444],
        address: "",
      },
      notificationPreferences: {
        email: user?.notificationPreferences?.email ?? true,
        push: user?.notificationPreferences?.push ?? true,
        urgentAlerts: user?.notificationPreferences?.urgentAlerts ?? true,
      }
    },
  });

  const locationValue = useWatch({
    control,
    name: "location",
  });

  const updateMut = useMutation({
    mutationFn: updateProfile,
    onSuccess: (res) => {
      setAuth({
        accessToken,
        refreshToken,
        user: res.data.user || res.data,
        role,
      });
      qc.invalidateQueries({ queryKey: ["profile"] });
      toast.success("Profile updated");
    },
    onError: () => toast.error("Update failed"),
  });

  const avatarMut = useMutation({
    mutationFn: (file) => {
      const fd = new FormData();
      fd.append("avatar", file);
      return uploadAvatar(fd);
    },
    onSuccess: (res) => {
      setAuth({
        accessToken,
        refreshToken,
        user: res.data.user || res.data,
        role,
      });
      qc.invalidateQueries({ queryKey: ["profile"] });
      toast.success("Avatar updated");
    },
    onError: () => toast.error("Upload failed"),
  });

  const { getRootProps, getInputProps } = useDropzone({
    accept: { "image/*": [] },
    maxSize: 5 * 1024 * 1024,
    multiple: false,
    onDrop: ([file]) => file && avatarMut.mutate(file),
  });

  const onSubmit = (data) =>
    updateMut.mutate({
      ...data,
      isAvailable,
      location: data.location ? { ...data.location, type: "Point" } : undefined,
    });

  if (isLoading) return <LoadingSpinner fullPage />;

  return (
    <div className="max-w-4xl mx-auto space-y-6 px-4 pb-12">
      <h1 className="text-2xl font-black text-slate-800">My Profile</h1>

      <div className="grid md:grid-cols-3 gap-6">
        {/* Left — avatar card */}
        <div className="bg-white rounded-xl p-6 shadow-sm border border-slate-100 flex flex-col items-center text-center">
          <div
            {...getRootProps()}
            className="relative cursor-pointer group mb-4"
          >
            <input {...getInputProps()} />
            <div className="w-24 h-24 rounded-full bg-slate-100 flex items-center justify-center overflow-hidden ring-4 ring-primary/20">
              {user?.profilePicture ? (
                <img
                  src={user.profilePicture}
                  alt=""
                  className="w-full h-full object-cover"
                />
              ) : (
                <RiUserLine size={36} className="text-slate-400" />
              )}
            </div>
            <div className="absolute inset-0 rounded-full bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
              <RiCameraLine size={20} className="text-white" />
            </div>
          </div>
          <h3 className="font-black text-slate-800">
            {user?.firstName} {user?.lastName}
          </h3>
          <p className="text-slate-400 text-sm">{user?.email}</p>

          {user?.bloodType && (
            <div className="flex items-center gap-2 mt-3">
              <MdBloodtype size={18} className="text-primary" />
              <span className="font-bold text-primary">{user.bloodType}</span>
            </div>
          )}

          <div className="mt-4 w-full space-y-3">
            <div className="flex items-center justify-between p-3 bg-slate-50 rounded-xl">
              <span className="text-sm font-semibold text-slate-600">
                Available to Donate
              </span>
              <button
                onClick={() => {
                  if (!isAvailable && !user.bloodEligible) {
                    toast.error("You cannot mark yourself as available while in a resting period.");
                    return;
                  }
                  const newStatus = !isAvailable;
                  setIsAvailable(newStatus);
                  updateMut.mutate({ isAvailable: newStatus });
                }}
                disabled={!isAvailable && !user.bloodEligible}
                className={`w-11 h-6 rounded-full transition-colors relative ${isAvailable ? "bg-green-500" : "bg-slate-300"} ${!isAvailable && !user.bloodEligible ? "opacity-50 cursor-not-allowed" : ""}`}
              >
                <span
                  className={`absolute top-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform ${isAvailable ? "translate-x-5" : "translate-x-0.5"}`}
                />
              </button>
            </div>

            {/* Eligibility Banner */}
            {user?.hasMedicalRecord && (
              <div
                className={`p-3 rounded-xl border text-left ${user.bloodEligible ? "bg-green-50 border-green-100" : "bg-amber-50 border-amber-100"}`}
              >
                <div className="flex items-center gap-2 mb-1">
                  <div
                    className={`w-2 h-2 rounded-full ${user.bloodEligible ? "bg-green-500" : "bg-amber-500"}`}
                  />
                  <span
                    className={`text-xs font-bold uppercase tracking-wider ${user.bloodEligible ? "text-green-700" : "text-amber-700"}`}
                  >
                    {user.bloodEligible ? "Eligible" : "Not Eligible"}
                  </span>
                </div>
                <p className="text-[11px] leading-tight text-slate-600">
                  {user.bloodEligible
                    ? "You meet all health requirements to donate blood."
                    : user.bloodEligibilityReason}
                </p>

                {user.nextBloodEligibleDate && (
                  <div className="mt-2 pt-2 border-t border-amber-100 flex items-center justify-between">
                    <span className="text-[10px] font-bold text-amber-600 uppercase">
                      Next Donation
                    </span>
                    <span className="text-[11px] font-black text-amber-700">
                      {new Date(user.nextBloodEligibleDate).toLocaleDateString(
                        "en-EG",
                        {
                          day: "numeric",
                          month: "short",
                        },
                      )}
                    </span>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Right — edit form */}
        <div className="md:col-span-2 bg-white rounded-xl p-6 shadow-sm border border-slate-100">
          <h3 className="font-bold text-slate-700 mb-5">Edit Information</h3>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase mb-1.5">
                  First Name
                </label>
                <input
                  {...register("firstName", { required: true })}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-200 focus:border-primary outline-none text-sm transition"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase mb-1.5">
                  Last Name
                </label>
                <input
                  {...register("lastName", { required: true })}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-200 focus:border-primary outline-none text-sm transition"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase mb-1.5">
                Phone
              </label>
              <input
                {...register("phone")}
                placeholder="01xxxxxxxxx"
                className="w-full px-3 py-2.5 rounded-xl border border-slate-200 focus:border-primary outline-none text-sm transition"
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase mb-1.5">
                  Age
                </label>
                <input
                  {...register("age", { valueAsNumber: true })}
                  type="number"
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-200 focus:border-primary outline-none text-sm transition"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase mb-1.5">
                  Gender
                </label>
                <select
                  {...register("gender")}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-200 focus:border-primary outline-none text-sm transition bg-white"
                >
                  <option value="">Select</option>
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                </select>
              </div>
            </div>

            <div className="space-y-4 pt-4 border-t border-slate-100">
              <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <RiMapPinLine size={16} className="text-primary" />
                Your Location
              </h3>
              <p className="text-xs text-slate-500">
                Set your location to find nearby donation requests.
              </p>
              <MapPicker
                value={locationValue}
                onChange={(val) =>
                  setValue("location", val, { shouldDirty: true })
                }
              />
            </div>

            <div className="space-y-4 pt-6 border-t border-slate-100">
              <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <RiNotification3Line size={16} className="text-primary" />
                Notification Preferences
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {[
                  { key: 'email', label: 'Email Alerts' },
                  { key: 'push', label: 'Push Notifications' },
                  { key: 'urgentAlerts', label: 'Urgent Broadcats' }
                ].map(({ key, label }) => (
                  <label key={key} className="flex items-center justify-between p-3 bg-slate-50 rounded-xl cursor-pointer hover:bg-slate-100 transition">
                    <span className="text-xs font-bold text-slate-600">{label}</span>
                    <div className="relative">
                      <input
                        type="checkbox"
                        {...register(`notificationPreferences.${key}`)}
                        className="sr-only peer"
                      />
                      <div className="w-10 h-5 bg-slate-300 rounded-full peer peer-checked:bg-green-500 transition-colors after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-4 after:w-4 after:transition-transform peer-checked:after:translate-x-5"></div>
                    </div>
                  </label>
                ))}
              </div>
            </div>

            <button
              type="submit"
              disabled={updateMut.isPending}
              className="w-full sm:w-auto flex items-center justify-center gap-2 bg-primary text-white font-bold px-8 py-3 rounded-xl hover:opacity-90 transition disabled:opacity-60"
            >
              <RiSaveLine size={16} />{" "}
              {updateMut.isPending ? "Saving..." : "Save Changes"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default ProfilePage;
