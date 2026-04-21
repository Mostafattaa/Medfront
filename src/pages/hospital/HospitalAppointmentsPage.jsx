import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import {
  getHospitalAppointments,
  scheduleAppointment,
  completeAppointment,
} from "../../api/hospital.api";
import LoadingSpinner from "../../components/shared/LoadingSpinner.jsx";
import StatusBadge from "../../components/shared/StatusBadge.jsx";
import EmptyState from "../../components/shared/EmptyState.jsx";
import DonationTypeBadge from "../../components/shared/DonationTypeBadge.jsx";
import {
  RiCalendarLine,
  RiAddLine,
  RiCheckLine,
  RiDropLine,
  RiHeartPulseLine,
} from "react-icons/ri";
import toast from "react-hot-toast";

const HospitalAppointmentsPage = () => {
  const [showForm, setShowForm] = useState(false);
  const [completeDialog, setCompleteDialog] = useState(null);
  const [donationType, setDonationType] = useState("blood");
  const qc = useQueryClient();
  const { register, handleSubmit, reset, watch } = useForm({
    defaultValues: { donationType: "blood" },
  });

  const selectedType = watch("donationType");

  const { data, isLoading } = useQuery({
    queryKey: ["hospital-appointments"],
    queryFn: getHospitalAppointments,
  });
  const appointments = Array.isArray(data?.data) ? data.data : [];

  const scheduleMut = useMutation({
    mutationFn: scheduleAppointment,
    onSuccess: () => {
      qc.invalidateQueries(["hospital-appointments"]);
      toast.success("Appointment scheduled");
      reset();
      setShowForm(false);
    },
    onError: (e) => toast.error(e.response?.data?.message || "Failed"),
  });

  const completeMut = useMutation({
    mutationFn: ({ id, data }) => completeAppointment(id, data),
    onSuccess: () => {
      qc.invalidateQueries(["hospital-appointments"]);
      toast.success("Marked as completed");
      setDonationType("blood");
    },
    onError: (e) => toast.error(e.response?.data?.message || "Failed to complete appointment"),
  });

  const handleComplete = () => {
    completeMut.mutate({ id: completeDialog.id, data: { donationType } });
    setCompleteDialog(null);
  };

  if (isLoading) return <LoadingSpinner fullPage />;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-black text-slate-800">Appointments</h1>
        <button
          onClick={() => setShowForm(!showForm)}
          className="flex items-center gap-1.5 bg-[#0060a8] text-white text-sm font-bold px-4 py-2 rounded-xl hover:opacity-90 transition"
        >
          <RiAddLine size={16} /> Schedule
        </button>
      </div>

      {showForm && (
        <div className="bg-white rounded-xl p-6 shadow-sm border border-slate-100">
          <h3 className="font-bold text-slate-700 mb-4">Schedule Appointment</h3>
          <form onSubmit={handleSubmit((d) => scheduleMut.mutate(d))} className="space-y-4">

            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase mb-1.5">
                Donor User ID
              </label>
              <input
                {...register("userId", { required: true })}
                placeholder="User MongoDB ID"
                className="w-full px-3 py-2.5 rounded-xl border border-slate-200 focus:border-primary outline-none text-sm font-mono"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase mb-1.5">
                Date & Time
              </label>
              <input
                type="datetime-local"
                {...register("date", { required: true })}
                className="w-full px-3 py-2.5 rounded-xl border border-slate-200 focus:border-primary outline-none text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase mb-1.5">
                Donation Type
              </label>
              <div className="grid grid-cols-2 gap-3">
                <label
                  className={`flex items-center gap-2 p-3 rounded-xl border-2 cursor-pointer transition ${
                    selectedType === "blood"
                      ? "border-[#b7131a] bg-red-50"
                      : "border-slate-200 hover:border-slate-300"
                  }`}
                >
                  <input
                    type="radio"
                    value="blood"
                    {...register("donationType", { required: true })}
                    className="accent-red-600"
                  />
                  <span className="text-sm font-bold text-slate-700">
                    Blood <span className="text-xs text-slate-400 font-normal">(450ml)</span>
                  </span>
                </label>
                <label
                  className={`flex items-center gap-2 p-3 rounded-xl border-2 cursor-pointer transition ${
                    selectedType === "plasma"
                      ? "border-[#8a30b0] bg-purple-50"
                      : "border-slate-200 hover:border-slate-300"
                  }`}
                >
                  <input
                    type="radio"
                    value="plasma"
                    {...register("donationType", { required: true })}
                    className="accent-purple-600"
                  />
                  <span className="text-sm font-bold text-slate-700">
                    Plasma <span className="text-xs text-slate-400 font-normal">(600ml)</span>
                  </span>
                </label>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase mb-1.5">
                Notes
              </label>
              <textarea
                {...register("notes")}
                rows={2}
                placeholder="Optional notes..."
                className="w-full px-3 py-2.5 rounded-xl border border-slate-200 focus:border-primary outline-none text-sm resize-none"
              />
            </div>

            <div className="flex gap-3">
              <button
                type="submit"
                disabled={scheduleMut.isPending}
                className="bg-[#0060a8] text-white font-bold px-6 py-2.5 rounded-xl hover:opacity-90 transition disabled:opacity-60 text-sm"
              >
                {scheduleMut.isPending ? "Scheduling..." : "Schedule"}
              </button>
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="border border-slate-200 text-slate-600 font-bold px-6 py-2.5 rounded-xl hover:bg-slate-50 transition text-sm"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {appointments.length === 0 ? (
        <EmptyState
          icon={RiCalendarLine}
          title="No appointments"
          message="Schedule your first appointment above."
        />
      ) : (
        <div className="space-y-3">
          {appointments.map((apt) => (
            <div
              key={apt._id}
              className="bg-white rounded-xl p-5 shadow-sm border border-slate-100 flex items-center justify-between gap-4"
            >
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-blue-50 rounded-xl flex items-center justify-center flex-shrink-0">
                  <RiCalendarLine size={20} className="text-[#0060a8]" />
                </div>
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <p className="font-bold text-slate-800 text-sm">
                      {new Date(apt.date).toLocaleDateString("en-EG", {
                        weekday: "short",
                        day: "numeric",
                        month: "short",
                      })}
                      <span className="text-slate-400 font-normal ml-2">
                        {new Date(apt.date).toLocaleTimeString([], {
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </span>
                    </p>
                    {apt.donationType && <DonationTypeBadge type={apt.donationType} />}
                  </div>
                  {apt.notes && (
                    <p className="text-xs text-slate-400 mt-0.5">{apt.notes}</p>
                  )}
                </div>
              </div>
              <div className="flex items-center gap-3">
                <StatusBadge status={apt.status} />
                {apt.status === "Scheduled" && (
                  <button
                    onClick={() => setCompleteDialog({ id: apt._id })}
                    className="flex items-center gap-1 text-xs text-green-600 font-bold hover:underline"
                  >
                    <RiCheckLine size={14} /> Complete
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Complete Dialog */}
      {completeDialog && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm">
          <div className="bg-white rounded-2xl w-full max-w-sm shadow-xl">
            <div className="p-6">
              <h3 className="text-lg font-black text-slate-800 mb-2">Complete Appointment</h3>
              <p className="text-sm text-slate-500 mb-5">
                What type of donation did the donor make?
              </p>

              <div className="grid grid-cols-2 gap-3 mb-6">
                <button
                  onClick={() => setDonationType("blood")}
                  className={`p-4 rounded-xl border-2 transition text-center flex flex-col items-center gap-2 ${
                    donationType === "blood"
                      ? "border-[#b7131a] bg-red-50"
                      : "border-slate-100 bg-white hover:border-slate-200"
                  }`}
                >
                  <RiDropLine size={24} className={donationType === "blood" ? "text-[#b7131a]" : "text-slate-400"} />
                  <span className={`text-sm font-bold ${donationType === "blood" ? "text-[#b7131a]" : "text-slate-600"}`}>
                    Whole Blood
                  </span>
                  <span className="text-[10px] text-slate-400">56-day wait</span>
                </button>
                <button
                  onClick={() => setDonationType("plasma")}
                  className={`p-4 rounded-xl border-2 transition text-center flex flex-col items-center gap-2 ${
                    donationType === "plasma"
                      ? "border-[#8a30b0] bg-purple-50"
                      : "border-slate-100 bg-white hover:border-slate-200"
                  }`}
                >
                  <RiHeartPulseLine size={24} className={donationType === "plasma" ? "text-[#8a30b0]" : "text-slate-400"} />
                  <span className={`text-sm font-bold ${donationType === "plasma" ? "text-[#8a30b0]" : "text-slate-600"}`}>
                    Plasma
                  </span>
                  <span className="text-[10px] text-slate-400">7-day wait</span>
                </button>
              </div>

              <div className="flex gap-3">
                <button
                  onClick={() => setCompleteDialog(null)}
                  className="flex-1 py-2.5 rounded-xl font-bold text-sm bg-slate-100 hover:bg-slate-200 text-slate-700 transition"
                >
                  Cancel
                </button>
                <button
                  onClick={handleComplete}
                  disabled={completeMut.isPending}
                  className="flex-1 py-2.5 rounded-xl font-bold text-sm bg-green-600 hover:bg-green-700 text-white transition disabled:opacity-60"
                >
                  {completeMut.isPending ? "Saving..." : "Confirm"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default HospitalAppointmentsPage;
