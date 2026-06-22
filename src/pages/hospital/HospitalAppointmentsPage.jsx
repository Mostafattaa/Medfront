import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import {
  getHospitalAppointments,
  scheduleAppointment,
  completeAppointment,
  rescheduleAppointment,
  cancelAppointment,
  getPendingReschedules,
  acceptRescheduleRequest,
  proposeRescheduleDate,
} from "../../api/hospital.api";
import LoadingSpinner from "../../components/shared/LoadingSpinner.jsx";
import StatusBadge from "../../components/shared/StatusBadge.jsx";
import BloodTypeBadge from "../../components/shared/BloodTypeBadge.jsx";
import DonationTypeBadge from "../../components/shared/DonationTypeBadge.jsx";
import Pagination from "../../components/shared/Pagination.jsx";
import {
  RiCalendarLine,
  RiAddLine,
  RiCheckLine,
  RiDropLine,
  RiHeartPulseLine,
  RiAlarmLine,
  RiMailLine,
  RiPhoneLine,
  RiCloseCircleLine,
  RiSearchLine,
  RiTimeLine,
} from "react-icons/ri";
import toast from "react-hot-toast";
import { formatDate, formatTime, toLocalISOString } from "../../utils/dateUtils";

const HospitalAppointmentsPage = () => {
  const [showForm, setShowForm] = useState(false);
  const [completeDialog, setCompleteDialog] = useState(null);
  const [rescheduleDialog, setRescheduleDialog] = useState(null);
  const [cancelDialog, setCancelDialog] = useState(null);
  const [proposeDialog, setProposeDialog] = useState(null);
  const [proposedDate, setProposedDate] = useState("");
  const [newDate, setNewDate] = useState("");
  const [donationType, setDonationType] = useState("blood");
  const [search, setSearch] = useState("");
  const [activePage, setActivePage] = useState(1);
  const [finishedPage, setFinishedPage] = useState(1);
  const PER_PAGE_ACTIVE = 5;
  const PER_PAGE_FINISHED = 10;
  const qc = useQueryClient();
  const { register, handleSubmit, reset } = useForm({
    defaultValues: { donationType: "blood" },
  });

  const { data, isLoading } = useQuery({
    queryKey: ["hospital-appointments"],
    queryFn: getHospitalAppointments,
  });
  const appointments = Array.isArray(data?.data) ? data.data : [];

  const { data: rescheduleData } = useQuery({
    queryKey: ["pending-reschedules"],
    queryFn: getPendingReschedules,
  });
  const pendingReschedules = Array.isArray(rescheduleData?.data?.appointments) ? rescheduleData.data.appointments : [];

  const filteredAppointments = appointments.filter(a => {
    if (!search) return true;
    const name = `${a.userId?.firstName || ''} ${a.userId?.lastName || ''}`.toLowerCase();
    const email = (a.userId?.email || '').toLowerCase();
    const phone = (a.userId?.phone || '').toLowerCase();
    const notes = (a.notes || '').toLowerCase();
    const bloodType = (a.userId?.bloodType || '').toLowerCase();
    const id = (a.appointmentId || '').toLowerCase();
    const sTerm = search.toLowerCase();
    return name.includes(sTerm) || email.includes(sTerm) || phone.includes(sTerm) || notes.includes(sTerm) || bloodType.includes(sTerm) || id.includes(sTerm);
  });

  useEffect(() => {
    setActivePage(1);
    setFinishedPage(1);
  }, [search]);

  const scheduleMut = useMutation({
    mutationFn: scheduleAppointment,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["hospital-appointments"] });
      toast.success("Appointment scheduled");
      reset();
      setShowForm(false);
    },
    onError: (e) => toast.error(e.response?.data?.message || "Failed"),
  });

  const completeMut = useMutation({
    mutationFn: ({ id, data }) => completeAppointment(id, data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["hospital-appointments"] });
      toast.success("Marked as completed");
    },
    onError: (e) => toast.error(e.response?.data?.message || "Failed"),
  });

  const rescheduleMut = useMutation({
    mutationFn: ({ id, date }) => rescheduleAppointment(id, { date }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["hospital-appointments"] });
      toast.success("Rescheduled");
      setRescheduleDialog(null);
    },
    onError: (e) => toast.error(e.response?.data?.message || "Failed"),
  });

  const cancelMut = useMutation({
    mutationFn: (id) => cancelAppointment(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["hospital-appointments"] });
      toast.success("Cancelled");
      setCancelDialog(null);
    },
    onError: (e) => toast.error(e.response?.data?.message || "Failed"),
  });

  const acceptRescheduleMut = useMutation({
    mutationFn: (appointmentId) => acceptRescheduleRequest(appointmentId),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["hospital-appointments"] });
      qc.invalidateQueries({ queryKey: ["pending-reschedules"] });
      toast.success("Reschedule request accepted!");
    },
    onError: (e) => toast.error(e.response?.data?.message || "Failed to accept"),
  });

  const proposeRescheduleMut = useMutation({
    mutationFn: ({ appointmentId, proposedDate }) => proposeRescheduleDate(appointmentId, proposedDate),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["hospital-appointments"] });
      qc.invalidateQueries({ queryKey: ["pending-reschedules"] });
      toast.success("Alternative date proposed!");
      setProposeDialog(null);
    },
    onError: (e) => toast.error(e.response?.data?.message || "Failed to propose"),
  });

  if (isLoading) return <LoadingSpinner fullPage />;

  const activeAll = filteredAppointments.filter((a) => a.status === "Scheduled");
  const finishedAll = filteredAppointments.filter((a) => a.status !== "Scheduled");

  const totalActivePages = Math.ceil(activeAll.length / PER_PAGE_ACTIVE);
  const paginatedActive = activeAll.slice((activePage - 1) * PER_PAGE_ACTIVE, activePage * PER_PAGE_ACTIVE);

  const totalFinishedPages = Math.ceil(finishedAll.length / PER_PAGE_FINISHED);
  const paginatedFinished = finishedAll.slice((finishedPage - 1) * PER_PAGE_FINISHED, finishedPage * PER_PAGE_FINISHED);

  return (
    <div className="max-w-6xl mx-auto space-y-6 pb-20">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <h1 className="text-3xl font-black text-slate-800 tracking-tight">Appointments Hub</h1>
        <div className="flex items-center gap-3">
          {/* Search bar */}
          <div className="relative w-64">
            <RiSearchLine className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search donor or ID..."
              className="w-full pl-9 pr-4 py-2 bg-white border border-slate-200 rounded-xl text-slate-850 placeholder:text-slate-400 outline-none text-xs focus:border-[#0060a8] transition shadow-sm"
            />
          </div>
          <button
            onClick={() => setShowForm(!showForm)}
            className="flex items-center gap-2 bg-[#0060a8] text-white font-black px-5 py-2.5 rounded-xl hover:bg-[#004e8c] transition text-xs shadow-md shadow-blue-100"
          >
            <RiAddLine size={16} /> New Appointment
          </button>
        </div>
      </div>

      {showForm && (
        <div className="bg-white rounded-3xl p-8 shadow-sm border border-slate-100 animate-fadeIn">
          <h3 className="text-lg font-black text-slate-800 mb-6">Schedule Manual Appointment</h3>
          <form onSubmit={handleSubmit((d) => scheduleMut.mutate({ ...d, date: new Date(d.date).toISOString() }))} className="space-y-6">
            <div className="grid md:grid-cols-2 gap-6">
              <div>
                <label className="block text-xs font-black text-slate-400 uppercase tracking-widest mb-2">Donor User ID</label>
                <input {...register("userId", { required: true })} placeholder="Enter User ID" className="w-full px-4 py-3 rounded-2xl border border-slate-200 focus:border-red-500 outline-none font-mono text-sm transition" />
              </div>
              <div>
                <label className="block text-xs font-black text-slate-400 uppercase tracking-widest mb-2">Date & Time</label>
                <input 
                  type="datetime-local" 
                  {...register("date", { required: true })} 
                  min={new Date().toISOString().slice(0, 16)}
                  className="w-full px-4 py-3 rounded-2xl border border-slate-200 focus:border-red-500 outline-none text-sm transition" 
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-black text-slate-400 uppercase tracking-widest mb-2">Donation Type</label>
              <select {...register("donationType", { required: true })} className="w-full px-4 py-3 rounded-2xl border border-slate-200 focus:border-red-500 outline-none text-sm bg-white transition">
                <option value="blood">Whole Blood (450ml)</option>
                <option value="plasma">Plasma (600ml)</option>
              </select>
            </div>
            <div className="flex gap-4">
              <button type="submit" className="bg-[#0060a8] text-white font-black px-8 py-3 rounded-2xl hover:bg-[#004e8c] transition">Schedule Now</button>
              <button type="button" onClick={() => setShowForm(false)} className="bg-slate-100 text-slate-600 font-black px-8 py-3 rounded-2xl hover:bg-slate-200 transition">Cancel</button>
            </div>
          </form>
        </div>
      )}

      {/* PENDING RESCHEDULE REQUESTS */}
      {pendingReschedules.length > 0 && (
        <div className="space-y-4">
          <div className="flex items-center gap-2 px-2">
            <RiTimeLine size={18} className="text-amber-500" />
            <h2 className="text-xs font-black uppercase text-slate-500 tracking-widest">Pending Reschedule Requests ({pendingReschedules.length})</h2>
          </div>
          <div className="grid gap-4">
            {pendingReschedules.map((apt) => (
              <div key={apt._id} className="bg-gradient-to-br from-amber-50 to-orange-50 rounded-3xl p-6 shadow-sm border-2 border-amber-200">
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                  <div className="flex items-start gap-5 flex-1 min-w-0">
                    <div className="w-14 h-14 rounded-2xl bg-amber-100 text-amber-600 flex items-center justify-center shrink-0 shadow-inner">
                      <RiTimeLine size={28} />
                    </div>
                    <div className="flex-1 min-w-0 space-y-3">
                      <div className="flex flex-wrap items-center gap-3">
                        <span className="text-lg font-black text-slate-800">{apt.userId?.firstName} {apt.userId?.lastName}</span>
                        {apt.userId?.bloodType && <BloodTypeBadge type={apt.userId.bloodType} />}
                        <span className="px-3 py-1 bg-amber-500 text-white text-[10px] font-black rounded-lg uppercase tracking-wider">Reschedule Request</span>
                      </div>
                      
                      <div className="bg-white/70 p-4 rounded-2xl border border-amber-100 space-y-2">
                        <div className="flex items-center gap-3">
                          <span className="text-xs font-black text-slate-500 uppercase tracking-wider">Original:</span>
                          <span className="text-sm font-bold text-slate-600">{formatDate(apt.originalDate || apt.date)} @ {formatTime(apt.originalDate || apt.date)}</span>
                        </div>
                        <div className="flex items-center gap-3">
                          <span className="text-xs font-black text-amber-600 uppercase tracking-wider">Requested:</span>
                          <span className="text-sm font-bold text-amber-700">{formatDate(apt.requestedDate)} @ {formatTime(apt.requestedDate)}</span>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-4 text-xs font-bold text-slate-500">
                        <div className="flex items-center gap-1.5"><RiMailLine size={14} className="text-slate-400" /> {apt.userId?.email}</div>
                        <div className="flex items-center gap-1.5"><RiPhoneLine size={14} className="text-slate-400" /> {apt.userId?.phone}</div>
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-col gap-3 shrink-0 lg:w-52">
                    <button 
                      onClick={() => acceptRescheduleMut.mutate(apt._id)}
                      className="w-full flex items-center justify-center gap-2 py-3.5 bg-green-600 text-white font-black text-sm rounded-2xl hover:bg-green-700 transition shadow-lg shadow-green-100"
                    >
                      <RiCheckLine size={20} /> Accept Request
                    </button>
                    <button 
                      onClick={() => setProposeDialog({ id: apt._id, requestedDate: apt.requestedDate })}
                      className="w-full flex items-center justify-center gap-2 py-3 bg-white border-2 border-amber-300 text-amber-700 font-bold text-sm rounded-2xl hover:bg-amber-50 transition"
                    >
                      Propose Different Date
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeAll.length > 0 ? (
        <div className="space-y-4">
          <div className="flex items-center gap-2 px-2">
             <RiAlarmLine size={18} className="text-[#0060a8]" />
             <h2 className="text-xs font-black uppercase text-slate-500 tracking-widest">Active Queue ({activeAll.length})</h2>
          </div>
          <div className="grid gap-4">
            {paginatedActive.map((apt) => {
              const isOverdue = new Date(apt.date) < new Date();
              return (
                <div key={apt._id} className={`bg-white rounded-3xl p-6 shadow-sm border-2 transition-all ${isOverdue ? 'border-amber-100 bg-amber-50/10' : 'border-slate-50 hover:border-blue-100'}`}>
                  <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                    <div className="flex items-start gap-5 flex-1 min-w-0">
                      <div className={`w-14 h-14 rounded-2xl flex items-center justify-center shrink-0 shadow-inner ${isOverdue ? 'bg-amber-100 text-amber-600' : 'bg-blue-50 text-[#0060a8]'}`}>
                        <RiCalendarLine size={28} />
                      </div>
                      <div className="flex-1 min-w-0 space-y-3">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-lg font-black text-slate-800">{formatDate(apt.date)}</span>
                          <span className="text-lg font-bold text-slate-400">@ {formatTime(apt.date)}</span>
                          {apt.donationType && <DonationTypeBadge type={apt.donationType} />}
                          {isOverdue && <span className="px-2.5 py-1 bg-amber-500 text-white text-[10px] font-black rounded-lg uppercase tracking-wider">Overdue</span>}
                        </div>
                        
                        {/* If matched, show both Donor and Patient */}
                        {apt.receiveRequestId && apt.receiveRequestId.donorId ? (
                          <div className="flex flex-col gap-2">
                            <div className="flex flex-col sm:flex-row sm:items-center gap-4 bg-slate-50/50 p-3 rounded-xl border border-slate-100">
                              <div className="w-16 shrink-0"><span className="text-[10px] font-black uppercase text-green-600 bg-green-50 px-2 py-1 rounded-md">Donor</span></div>
                              <div className="flex items-center gap-3 pr-4 sm:border-r border-slate-200">
                                <p className="font-black text-slate-800 truncate">{apt.receiveRequestId.donorId.firstName} {apt.receiveRequestId.donorId.lastName}</p>
                                {apt.receiveRequestId.donorId.bloodType && <BloodTypeBadge type={apt.receiveRequestId.donorId.bloodType} />}
                              </div>
                              <div className="flex flex-wrap items-center gap-4 text-xs font-bold text-slate-500">
                                 <div className="flex items-center gap-1.5"><RiMailLine size={14} className="text-slate-400" /> {apt.receiveRequestId.donorId.email}</div>
                                 <div className="flex items-center gap-1.5"><RiPhoneLine size={14} className="text-slate-400" /> {apt.receiveRequestId.donorId.phone}</div>
                              </div>
                            </div>
                            <div className="flex flex-col sm:flex-row sm:items-center gap-4 bg-blue-50/30 p-3 rounded-xl border border-blue-50">
                              <div className="w-16 shrink-0"><span className="text-[10px] font-black uppercase text-blue-600 bg-blue-100 px-2 py-1 rounded-md">Patient</span></div>
                              <div className="flex items-center gap-3 pr-4 sm:border-r border-blue-100">
                                <p className="font-black text-slate-800 truncate">{apt.receiveRequestId.userId.firstName} {apt.receiveRequestId.userId.lastName}</p>
                                {apt.receiveRequestId.userId.bloodType && <BloodTypeBadge type={apt.receiveRequestId.userId.bloodType} />}
                              </div>
                              <div className="flex flex-wrap items-center gap-4 text-xs font-bold text-slate-500">
                                 <div className="flex items-center gap-1.5"><RiMailLine size={14} className="text-slate-400" /> {apt.receiveRequestId.userId.email}</div>
                                 <div className="flex items-center gap-1.5"><RiPhoneLine size={14} className="text-slate-400" /> {apt.receiveRequestId.userId.phone}</div>
                                 <StatusBadge status={apt.status} />
                              </div>
                            </div>
                          </div>
                        ) : (
                          <div className="flex flex-col sm:flex-row sm:items-center gap-4 bg-slate-50/50 p-4 rounded-2xl border border-slate-100">
                            <div className="flex items-center gap-3 pr-4 sm:border-r border-slate-200">
                              <p className="font-black text-slate-800 truncate">{apt.userId?.firstName} {apt.userId?.lastName}</p>
                              {apt.userId?.bloodType && <BloodTypeBadge type={apt.userId.bloodType} />}
                            </div>
                            <div className="flex flex-wrap items-center gap-4 text-xs font-bold text-slate-500">
                               <div className="flex items-center gap-1.5"><RiMailLine size={14} className="text-slate-400" /> {apt.userId?.email}</div>
                               <div className="flex items-center gap-1.5"><RiPhoneLine size={14} className="text-slate-400" /> {apt.userId?.phone}</div>
                               <StatusBadge status={apt.status} />
                            </div>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* ACTIONS COLUMN - Simplified & Robust */}
                    <div className="flex flex-col sm:flex-row lg:flex-col gap-3 shrink-0 lg:w-48">
                      <button 
                        onClick={() => {
                          // Pass appointment context so dialog knows if this is a donor or patient (transfusion)
                          const isPatientAppt = apt.donationType === "none" && apt.receiveRequestId;
                          setDonationType(isPatientAppt ? "none" : apt.donationType || "blood");
                          setCompleteDialog({ id: apt._id, isPatientAppointment: isPatientAppt, appointmentDonationType: apt.donationType });
                        }}
                        className="w-full flex items-center justify-center gap-2 py-3.5 bg-green-600 text-white font-black text-sm rounded-2xl hover:bg-green-700 transition shadow-lg shadow-green-100"
                      >
                        <RiCheckLine size={20} /> Mark Completed
                      </button>
                      <div className="flex gap-2">
                        <button 
                          onClick={() => setRescheduleDialog({ id: apt._id, date: apt.date })}
                          className="flex-1 flex items-center justify-center gap-2 py-2.5 bg-white border border-slate-200 text-slate-600 font-bold text-xs rounded-xl hover:bg-slate-50 transition"
                        >
                          Reschedule
                        </button>
                        <button 
                          onClick={() => setCancelDialog({ id: apt._id })}
                          className="flex-1 flex items-center justify-center gap-2 py-2.5 bg-white border border-red-100 text-red-500 font-bold text-xs rounded-xl hover:bg-red-50 transition"
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
          <Pagination page={activePage} totalPages={totalActivePages} onPageChange={setActivePage} theme="hospital" />
        </div>
      ) : (
        <div className="bg-white rounded-3xl p-10 border border-slate-100 text-center text-slate-400 font-semibold shadow-sm">
          No active scheduled appointments matching filters.
        </div>
      )}

      {finishedAll.length > 0 && (
        <div className="space-y-4 pt-10 border-t border-slate-100">
           <h2 className="text-xs font-black uppercase text-slate-400 tracking-widest px-2">History Archive ({finishedAll.length})</h2>
           <div className="grid md:grid-cols-2 gap-4">
              {paginatedFinished.map(apt => (
                <div key={apt._id} className="bg-white rounded-2xl p-4 flex items-center justify-between gap-4 border border-slate-100 opacity-90 hover:opacity-100 transition shadow-sm">
                   <div className="flex items-center gap-4 min-w-0">
                      <div className="w-12 h-12 bg-slate-50 rounded-xl flex items-center justify-center text-slate-400 shrink-0"><RiCalendarLine size={24} /></div>
                       {apt.receiveRequestId && apt.receiveRequestId.donorId ? (
                          <div className="min-w-0">
                             <div className="flex items-center gap-2 mb-1">
                               <span className="text-[10px] font-black uppercase text-green-600 bg-green-50 px-1.5 py-0.5 rounded">Match</span>
                               <p className="text-sm font-black text-slate-700 truncate">{apt.receiveRequestId.donorId.firstName} → {apt.receiveRequestId.userId.firstName}</p>
                             </div>
                             <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                               <p className="text-[10px] font-bold text-slate-400 uppercase tracking-tighter">{formatDate(apt.date)} • {formatTime(apt.date)}</p>
                               {apt.donationType && <DonationTypeBadge type={apt.donationType} />}
                             </div>
                          </div>
                       ) : (
                          <div className="min-w-0">
                             <div className="flex items-center gap-2 mb-1">
                               <p className="text-sm font-black text-slate-700 truncate">{apt.userId?.firstName} {apt.userId?.lastName}</p>
                               {apt.userId?.bloodType && <BloodTypeBadge type={apt.userId.bloodType} />}
                             </div>
                             <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                               <p className="text-[10px] font-bold text-slate-400 uppercase tracking-tighter">{formatDate(apt.date)} • {formatTime(apt.date)}</p>
                               {apt.donationType && <DonationTypeBadge type={apt.donationType} />}
                               <div className="flex items-center gap-1 text-[10px] text-slate-400"><RiMailLine size={10}/> {apt.userId?.email}</div>
                             </div>
                          </div>
                       )}
                   </div>
                   <div className="shrink-0 flex flex-col items-end gap-1">
                     <StatusBadge status={apt.status} />
                     {apt.blockchainTxHash && <span className="text-[9px] font-mono text-slate-300">#BC-RECORDED</span>}
                   </div>
                </div>
              ))}
           </div>
           <Pagination page={finishedPage} totalPages={totalFinishedPages} onPageChange={setFinishedPage} theme="hospital" />
        </div>
      )}


      {/* DIALOGS */}
      {completeDialog && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fadeIn">
          <div className="bg-white rounded-[2.5rem] w-full max-w-md shadow-2xl p-8 space-y-6">
            <div className="text-center space-y-2">
              {completeDialog.isPatientAppointment ? (
                <>
                  <div className="w-14 h-14 bg-blue-50 rounded-2xl flex items-center justify-center mx-auto mb-2">
                    <RiHeartPulseLine size={32} className="text-blue-500" />
                  </div>
                  <h3 className="text-2xl font-black text-slate-800 tracking-tight">Complete Transfusion</h3>
                  <p className="text-sm text-slate-500 font-medium">This is a <span className="font-black text-blue-600">patient transfusion appointment</span>. Confirming will mark the patient as having received blood from inventory.</p>
                </>
              ) : (
                <>
                  <div className="w-14 h-14 bg-green-50 rounded-2xl flex items-center justify-center mx-auto mb-2">
                    <RiDropLine size={32} className="text-green-600" />
                  </div>
                  <h3 className="text-2xl font-black text-slate-800 tracking-tight">Finalize Donation</h3>
                  <p className="text-sm text-slate-500 font-medium">Select the donation type to update the donor&apos;s records and inventory.</p>
                </>
              )}
            </div>
            
            {completeDialog.isPatientAppointment ? (
              /* Patient appointment: only Confirm Transfusion or Not Done */
              <div className="grid grid-cols-2 gap-3">
                <button type="button" onClick={() => setDonationType("none")} className={`p-4 rounded-2xl border-2 transition-all flex flex-col items-center gap-2 text-center ${donationType === "none" && 'completeDonationType' !== 'confirmed' ? 'border-blue-500 bg-blue-50 text-blue-600' : 'border-slate-100 bg-white text-slate-400 hover:border-slate-200'}`}>
                  <RiCheckLine size={28} className="text-blue-500" />
                  <span className="font-black text-xs uppercase tracking-tighter">Confirm Transfusion</span>
                  <span className="text-[10px] text-slate-400">Inventory deducted</span>
                </button>
                <button type="button" onClick={() => setDonationType("aborted")} className={`p-4 rounded-2xl border-2 transition-all flex flex-col items-center gap-2 text-center ${donationType === "aborted" ? 'border-red-500 bg-red-50 text-red-600' : 'border-slate-100 bg-white text-slate-400 hover:border-slate-200'}`}>
                  <RiCloseCircleLine size={28} />
                  <span className="font-black text-xs uppercase tracking-tighter">Not Done</span>
                  <span className="text-[10px] text-slate-400">No inventory change</span>
                </button>
              </div>
            ) : (
              /* Donor appointment: Blood / Plasma / Not Done */
              <div className="grid grid-cols-3 gap-3">
                <button type="button" onClick={() => setDonationType("blood")} className={`p-4 rounded-2xl border-2 transition-all flex flex-col items-center gap-2 text-center ${donationType === "blood" ? 'border-red-500 bg-red-50 text-red-600' : 'border-slate-100 bg-white text-slate-400 hover:border-slate-200'}`}>
                  <RiDropLine size={28} />
                  <span className="font-black text-xs uppercase tracking-tighter">Whole Blood</span>
                </button>
                <button type="button" onClick={() => setDonationType("plasma")} className={`p-4 rounded-2xl border-2 transition-all flex flex-col items-center gap-2 text-center ${donationType === "plasma" ? 'border-purple-500 bg-purple-50 text-purple-600' : 'border-slate-100 bg-white text-slate-400 hover:border-slate-200'}`}>
                  <RiHeartPulseLine size={28} />
                  <span className="font-black text-xs uppercase tracking-tighter">Plasma</span>
                </button>
                <button type="button" onClick={() => setDonationType("none")} className={`p-4 rounded-2xl border-2 transition-all flex flex-col items-center gap-2 text-center ${donationType === "none" ? 'border-slate-500 bg-slate-50 text-slate-700' : 'border-slate-100 bg-white text-slate-400 hover:border-slate-200'}`}>
                  <RiCloseCircleLine size={28} />
                  <span className="font-black text-xs uppercase tracking-tighter">Not Done</span>
                </button>
              </div>
            )}

            <div className="flex gap-3 pt-2">
              <button onClick={() => setCompleteDialog(null)} className="flex-1 py-4 bg-slate-100 text-slate-600 font-black rounded-2xl hover:bg-slate-200 transition">Cancel</button>
              <button 
                onClick={() => {
                  if (completeDialog.isPatientAppointment) {
                    if (donationType === "aborted") {
                      // Patient transfusion aborted — send abort signal
                      completeMut.mutate({ id: completeDialog.id, data: { abort: true } });
                    } else {
                      // Transfusion confirmed — donationType stays "none" on the appointment
                      completeMut.mutate({ id: completeDialog.id, data: {} });
                    }
                  } else {
                    // Donor appointment
                    completeMut.mutate({ id: completeDialog.id, data: { donationType } });
                  }
                  setCompleteDialog(null);
                }}
                className="flex-1 py-4 bg-green-600 text-white font-black rounded-2xl hover:bg-green-700 transition shadow-lg shadow-green-100"
              >
                Confirm
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Reschedule Dialog */}
      {rescheduleDialog && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fadeIn">
          <div className="bg-white rounded-[2.5rem] w-full max-w-sm shadow-2xl p-8 space-y-6">
            <h3 className="text-xl font-black text-slate-800 tracking-tight text-center">Reschedule Donor</h3>
            <input 
              type="datetime-local" 
              defaultValue={toLocalISOString(rescheduleDialog.date)} 
              onChange={(e) => setNewDate(e.target.value)} 
              min={new Date().toISOString().slice(0, 16)}
              className="w-full px-4 py-3 rounded-2xl border-2 border-slate-100 focus:border-red-500 outline-none text-sm font-bold transition" 
            />
            <div className="flex gap-3">
              <button onClick={() => setRescheduleDialog(null)} className="flex-1 py-4 bg-slate-100 text-slate-600 font-black rounded-2xl">Back</button>
              <button 
                onClick={() => rescheduleMut.mutate({ id: rescheduleDialog.id, date: new Date(newDate || rescheduleDialog.date).toISOString() })}
                className="flex-1 py-4 bg-red-600 text-white font-black rounded-2xl hover:bg-red-700 shadow-lg shadow-red-100 transition"
              >
                Update
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Cancel Dialog */}
      {cancelDialog && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fadeIn">
          <div className="bg-white rounded-[2.5rem] w-full max-w-sm shadow-2xl p-8 space-y-4">
            <div className="text-center space-y-2">
              <h3 className="text-xl font-black text-red-600 tracking-tight">Cancel Appointment?</h3>
              <p className="text-sm text-slate-500 font-medium px-4">This donor will be notified of the cancellation. This action cannot be undone.</p>
            </div>
            <div className="flex gap-3 pt-4">
              <button onClick={() => setCancelDialog(null)} className="flex-1 py-4 bg-slate-100 text-slate-600 font-black rounded-2xl hover:bg-slate-200 transition">Keep It</button>
              <button 
                onClick={() => cancelMut.mutate(cancelDialog.id)}
                className="flex-1 py-4 bg-red-600 text-white font-black rounded-2xl hover:bg-red-700 transition shadow-lg shadow-red-100"
              >
                Yes, Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Propose Alternative Date Dialog */}
      {proposeDialog && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fadeIn">
          <div className="bg-white rounded-[2.5rem] w-full max-w-md shadow-2xl p-8 space-y-6">
            <div className="text-center space-y-2">
              <h3 className="text-2xl font-black text-amber-600 tracking-tight">Propose Alternative Date</h3>
              <p className="text-sm text-slate-500 font-medium">The donor requested {formatDate(proposeDialog.requestedDate)} @ {formatTime(proposeDialog.requestedDate)}</p>
            </div>
            
            <div className="space-y-2">
              <label className="block text-xs font-black text-slate-400 uppercase tracking-widest">Your Proposed Date & Time</label>
              <input 
                type="datetime-local" 
                onChange={(e) => setProposedDate(e.target.value)} 
                min={new Date().toISOString().slice(0, 16)}
                className="w-full px-4 py-3 rounded-2xl border-2 border-amber-200 focus:border-amber-500 outline-none text-sm font-bold transition" 
              />
            </div>

            <div className="flex gap-3">
              <button onClick={() => setProposeDialog(null)} className="flex-1 py-4 bg-slate-100 text-slate-600 font-black rounded-2xl hover:bg-slate-200 transition">Cancel</button>
              <button 
                onClick={() => {
                  if (!proposedDate) {
                    toast.error("Please select a date and time");
                    return;
                  }
                  proposeRescheduleMut.mutate({ 
                    appointmentId: proposeDialog.id, 
                    proposedDate: new Date(proposedDate).toISOString() 
                  });
                }}
                className="flex-1 py-4 bg-amber-600 text-white font-black rounded-2xl hover:bg-amber-700 shadow-lg shadow-amber-100 transition"
              >
                Send Proposal
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default HospitalAppointmentsPage;
