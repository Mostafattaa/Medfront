import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import {
  getHospitalProfile,
  updateHospitalProfile,
} from "../../api/hospital.api";
import LoadingSpinner from "../../components/shared/LoadingSpinner.jsx";
import MapPicker from "../../components/shared/MapPicker.jsx";
import MapDisplay from "../../components/shared/MapDisplay.jsx";
import { RiHospitalLine, RiSaveLine, RiShieldCheckLine } from "react-icons/ri";
import { useState } from "react";
import toast from "react-hot-toast";

const HospitalProfilePage = () => {
  const qc = useQueryClient();
  const [editing, setEditing] = useState(false);
  const [location, setLocation] = useState(null);

  const { data, isLoading } = useQuery({
    queryKey: ["hospital-profile"],
    queryFn: getHospitalProfile,
  });
  const hospital = data?.data?.name ? data.data : data?.data || null;

  const { register, handleSubmit } = useForm({ values: hospital || {} });

  const mut = useMutation({
    mutationFn: updateHospitalProfile,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["hospital-profile"] });
      toast.success("Profile updated");
      setEditing(false);
    },
    onError: () => toast.error("Update failed"),
  });

  if (isLoading) return <LoadingSpinner fullPage />;

  return (
    <div className="max-w-4xl mx-auto space-y-6 px-4 pb-12">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-black text-slate-800">Hospital Profile</h1>
        <button
          onClick={() => setEditing(!editing)}
          className="text-sm font-bold text-primary border border-primary px-4 py-2 rounded-xl hover:bg-red-50 transition"
        >
          {editing ? "Cancel" : "Edit Profile"}
        </button>
      </div>

      <div className="grid md:grid-cols-3 gap-6">
        {/* Info card */}
        <div className="bg-white rounded-xl p-6 shadow-sm border border-slate-100 flex flex-col items-center text-center">
          <div className="w-16 h-16 bg-blue-50 rounded-2xl flex items-center justify-center mb-4">
            <RiHospitalLine size={32} className="text-[#0060a8]" />
          </div>
          <h3 className="font-black text-slate-800 text-lg">
            {hospital?.name}
          </h3>
          <p className="text-slate-400 text-sm mt-1">{hospital?.email}</p>
          <p className="text-slate-400 text-sm">{hospital?.phone}</p>

          <div className="flex flex-col gap-2 mt-4 w-full">
            <div
              className={`flex items-center justify-center gap-2 px-3 py-2 rounded-xl text-sm font-bold ${hospital?.isVerified ? "bg-green-50 text-green-700" : "bg-yellow-50 text-yellow-700"}`}
            >
              <RiShieldCheckLine size={16} />
              {hospital?.isVerified ? "Verified" : "Pending Verification"}
            </div>
            <div
              className={`px-3 py-2 rounded-xl text-sm font-bold text-center ${hospital?.hasBloodBank === "Yes" ? "bg-blue-50 text-[#0060a8]" : "bg-slate-50 text-slate-500"}`}
            >
              {hospital?.hasBloodBank === "Yes"
                ? "Has Blood Bank"
                : "No Blood Bank"}
            </div>
          </div>
        </div>

        {/* Edit form / map */}
        <div className="md:col-span-2 space-y-4">
          {editing ? (
            <div className="bg-white rounded-xl p-6 shadow-sm border border-slate-100">
              <form
                onSubmit={handleSubmit((d) =>
                  mut.mutate({
                    ...d,
                    ...(location && {
                      location: { ...location, type: "Point" },
                    }),
                  }),
                )}
                className="space-y-4"
              >
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase mb-1.5">
                    Hospital Name
                  </label>
                  <input
                    {...register("name")}
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-200 focus:border-primary outline-none text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase mb-1.5">
                    Phone
                  </label>
                  <input
                    {...register("phone")}
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-200 focus:border-primary outline-none text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase mb-1.5">
                    Address
                  </label>
                  <input
                    {...register("address")}
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-200 focus:border-primary outline-none text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase mb-1.5">
                    Location
                  </label>
                  <MapPicker
                    value={hospital?.location}
                    onChange={setLocation}
                  />
                </div>
                <button
                  type="submit"
                  disabled={mut.isPending}
                  className="w-full sm:w-auto flex items-center justify-center gap-2 bg-primary text-white font-bold px-8 py-3 rounded-xl hover:opacity-90 transition disabled:opacity-60 text-sm"
                >
                  <RiSaveLine size={16} />{" "}
                  {mut.isPending ? "Saving..." : "Save Changes"}
                </button>
              </form>
            </div>
          ) : (
            <div className="bg-white rounded-xl p-6 shadow-sm border border-slate-100 space-y-4">
              <div>
                <p className="text-xs font-bold text-slate-400 uppercase mb-1">
                  Address
                </p>
                <p className="text-slate-700 text-sm">
                  {hospital?.address || "—"}
                </p>
              </div>
              {hospital?.location?.coordinates && (
                <MapDisplay
                  coordinates={hospital.location.coordinates}
                  address={hospital.address}
                  height="200px"
                />
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default HospitalProfilePage;
