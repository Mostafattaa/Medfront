import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useForm, useWatch } from "react-hook-form";
import {
  getHospitalAppointments,
  scheduleAppointment,
  completeAppointment,
  rescheduleAppointment,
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
  RiAlarmLine,
  RiMailLine,
  RiPhoneLine,
} from "react-icons/ri";
import toast from "react-hot-toast";
import { formatDate, formatTime } from "../../utils/dateUtils";

const HospitalAppointmentsPage = () => {
  const [showForm, setShowForm] = useState(false);
  const [completeDialog, setCompleteDialog] = useState(null);
  const [rescheduleDialog, setRescheduleDialog] = useState(null); // { id: string, date: string }
  const [newDate, setNewDate] = useState("");
  const [donationType, setDonationType] = useState("blood");
  const qc = useQueryClient();
  const { register, handleSubmit, reset, control } = useForm({
    defaultValues: { donationType: "blood" },
  });

  const selectedType = useWatch({ control, name: "donationType" });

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

  const rescheduleMut = useMutation({
    mutationFn: ({ id, date }) => rescheduleAppointment(id, { date }),
    onSuccess: () => {
      qc.invalidateQueries(["hospital-appointments"]);
      toast.success("Appointment rescheduled");
      setRescheduleDialog(null);
      setNewDate("");
    },
    onError: (e) => toast.error(e.response?.data?.message || "Rescheduling failed"),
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
          <form onSubmit={handleSubmit((d) => scheduleMut.mutate({ ...d, date: new Date(d.date).toISOString() }))} className="space-y-4">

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
      ) : (() => {
        const active = appointments.filter((a) => a.status === "Scheduled");
        const finished = appointments.filter((a) => a.status !== "Scheduled");
        
        return (
          <div className="space-y-8">
            {/* ACTIVE APPOINTMENTS */}
            {active.length > 0 && (
              <div className="space-y-4">
                <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                  <h2 className="text-sm font-black uppercase text-slate-500 tracking-wider flex items-center gap-2">
                    <RiAlarmLine size={16} className="text-primary" /> Active Queue ({active.length})
                  </h2>
                </div>
                
                <div className="grid gap-4">
                  {active.map((apt) => {
                    const isPast = new Date(apt.date) < new Date();
                    return (
                      <div
                        key={apt._id}
                        className={`bg-white rounded-2xl p-5 shadow-sm border transition duration-300 ${
                          isPast ? "border-amber-100 bg-amber-50/30" : "border-slate-100 hover:border-blue-100"
                        }`}
                      >
                        <div className="flex items-start justify-between gap-4">
                          <div className="flex items-start gap-4 flex-1">
                            <div className={`w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0 ${
                              isPast ? "bg-amber-100 text-amber-600" : "bg-blue-50 text-[#0060a8]"
                            }`}>
                              <RiCalendarLine size={22} />
                            </div>
                            <div className="flex-1">
                              <div className="flex items-center gap-2 mb-2 flex-wrap">
                                <p className="font-black text-slate-800 text-sm">
                                  {formatDate(apt.date)}
                                  <span className="text-slate-400 font-bold ml-2">
                                    {formatTime(apt.date)}
                                  </span>
                                </p>
                                {apt.donationType && <DonationTypeBadge type={apt.donationType} />}
                                {isPast && (
                                  <span className="text-[10px] font-black px-2 py-0.5 bg-amber-100 text-amber-700 rounded uppercase tracking-tighter">
                                    Overdue
                                  </span>
                                )}
                              </div>
                              
                              {/* Donor Details Card */}
                              {apt.userId && (
                                <div className="bg-white/60 border border-slate-100 rounded-xl p-3 space-y-2">
                                  <div className="flex items-center justify-between">
                                    <p className="text-sm font-black text-slate-800">
                                      {apt.userId.firstName} {apt.userId.lastName}
                                    </p>
                                    <StatusBadge status={apt.status} />
                                  </div>
                                  <div className="flex flex-wrap gap-x-4 gap-y-1">
                                    {apt.userId.email && (
                                      <p className="text-xs text-slate-500 flex items-center gap-1 font-medium">
                                        <RiMailLine size={12} /> {apt.userId.email}
                                      </p>
                                    )}
                                    {apt.userId.phone && (
                                      <p className="text-xs text-slate-500 flex items-center gap-1 font-medium">
                                        <RiPhoneLine size={12} /> {apt.userId.phone}
                                      </p>
                                    )}
                                  </div>
                                </div>
                              )}

                              {apt.notes && (
                                <p className="text-xs italic text-slate-400 mt-3 pl-2 border-l-2 border-slate-100">
                                  &quot;{apt.notes}&quot;
                                </p>
                              )}
                            </div>
                          </div>

                          <div className="flex flex-col gap-2 shrink-0">
                            <button
                              onClick={() => setCompleteDialog({ id: apt._id })}
                              className="w-full flex items-center justify-center gap-1.5 px-4 py-2 bg-emerald-600 text-white text-xs font-black rounded-xl hover:bg-emerald-700 transition shadow-sm shadow-emerald-100"
                            >
                              <RiCheckLine size={16} /> Mark Completed
                            </button>
                            <button
                              onClick={() => setRescheduleDialog({ id: apt._id, date: apt.date })}
                              className="w-full flex items-center justify-center gap-1.5 px-4 py-2 border border-slate-200 text-slate-600 text-xs font-black rounded-xl hover:bg-slate-50 transition"
                            >
                              <RiCalendarLine size={14} /> Reschedule
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* FINISHED APPOINTMENTS */}
            {finished.length > 0 && (
              <div className="space-y-4 pt-4">
                <h2 className="text-sm font-black uppercase text-slate-400 tracking-wider">
                  History Archive ({finished.length})
                </h2>
                <div className="grid gap-3">
                  {finished.map((apt) => (
                    <div
                      key={apt._id}
                      className="bg-slate-50/50 rounded-xl p-4 border border-slate-100 opacity-75 grayscale-[0.5]"
                    >
                      <div className="flex items-center justify-between gap-4">
                        <div className="flex items-center gap-4 flex-1">
                          <div className="w-10 h-10 bg-slate-100 rounded-lg flex items-center justify-center flex-shrink-0">
                            <RiCalendarLine size={18} className="text-slate-400" />
                          </div>
                          <div className="min-w-0">
                            <div className="flex items-center gap-2 mb-0.5">
                              <p className="font-bold text-slate-600 text-sm truncate">
                                {apt.userId?.firstName} {apt.userId?.lastName || "Donor"}
                              </p>
                              <StatusBadge status={apt.status} />
                            </div>
                            <p className="text-xs text-slate-400 font-medium">
                              {formatDate(apt.date)} • {formatTime(apt.date)}
                            </p>
                          </div>
                        </div>
                        <div className="shrink-0">
                          {apt.donationType && <DonationTypeBadge type={apt.donationType} />}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        );
      })()}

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
      {/* Reschedule Dialog */}
      {rescheduleDialog && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm">
          <div className="bg-white rounded-2xl w-full max-w-sm shadow-xl p-6">
            <h3 className="text-lg font-black text-slate-800 mb-2">Reschedule Appointment</h3>
            <p className="text-sm text-slate-500 mb-5">
              Select a new date and time for this appointment.
            </p>
            <div className="space-y-4 mb-6">
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase mb-1.5">
                  New Date & Time
                </label>
                <input
                  type="datetime-local"
                  defaultValue={new Date(rescheduleDialog.date).toISOString().slice(0, 16)}
                  onChange={(e) => setNewDate(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-200 focus:border-primary outline-none text-sm"
                />
              </div>
            </div>
            <div className="flex gap-3">
              <button
                onClick={() => setRescheduleDialog(null)}
                className="flex-1 py-2.5 rounded-xl font-bold text-sm bg-slate-100 hover:bg-slate-200 text-slate-700 transition"
              >
                Cancel
              </button>
              <button
                onClick={() => rescheduleMut.mutate({ id: rescheduleDialog.id, date: new Date(newDate || rescheduleDialog.date).toISOString() })}
                disabled={rescheduleMut.isPending}
                className="flex-1 py-2.5 rounded-xl font-bold text-sm bg-[#0060a8] hover:opacity-90 text-white transition disabled:opacity-60"
              >
                {rescheduleMut.isPending ? "Updating..." : "Reschedule"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default HospitalAppointmentsPage;
