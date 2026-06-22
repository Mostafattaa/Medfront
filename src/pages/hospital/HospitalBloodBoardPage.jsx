import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient, keepPreviousData } from "@tanstack/react-query";
import {
  reviewRequest,
  getInventory,
  getMatchedDonors,
} from "../../api/hospital.api";
import { getBloodBoard as getPublicBoard } from "../../api/user.api";
import useAuthStore from "../../store/authStore";
import LoadingSpinner from "../../components/shared/LoadingSpinner.jsx";
import EmptyState from "../../components/shared/EmptyState.jsx";
import Pagination from "../../components/shared/Pagination.jsx";
import toast from "react-hot-toast";
import {
  RiDropLine,
  RiAlertLine,
  RiMapPinLine,
  RiCalendarLine,
  RiTimeLine,
  RiHospitalLine,
  RiUserLine,
  RiStickyNoteLine,
  RiPhoneLine,
  RiMailLine,
  RiCloseLine,
  RiCheckLine,
  RiDatabase2Line,
  RiUserSearchLine,
  RiWifiLine,
  RiArrowRightLine,
  RiRefreshLine,
  RiSearchLine,
} from "react-icons/ri";
import { MdBloodtype } from "react-icons/md";

const BLOOD_TYPES = ["All", "O-", "O+", "A-", "A+", "B-", "B+", "AB-", "AB+"];

const fmt = (d) =>
  d
    ? new Date(d).toLocaleDateString("en-EG", {
        day: "numeric",
        month: "short",
        year: "numeric",
      })
    : null;

/* ─── Hospital Fulfillment Modal ─────────────────────────────────────── */
const HospitalFulfillModal = ({ request, inventory, onClose, onSuccess }) => {
  const [method, setMethod] = useState(null); // "inventory" | "donor" | "alert"
  const [alertRadius, setAlertRadius] = useState(20);
  const [selectedDonor, setSelectedDonor] = useState(null);
  const [appointmentDate, setAppointmentDate] = useState("");

  // Fetch matched donors when donor method is selected
  const { data: matchedDonorsData, isLoading: donorsLoading } = useQuery({
    queryKey: ["matched-donors-for-blood-board", request.bloodType, request._id],
    queryFn: () => {
      const params = { bloodType: request.bloodType };
      if (request.location?.coordinates?.length === 2) {
        params.lng = request.location.coordinates[0];
        params.lat = request.location.coordinates[1];
      }
      return getMatchedDonors(params);
    },
    enabled: method === "donor",
  });
  const matchedDonors = matchedDonorsData?.data?.donors || [];

  const reviewMut = useMutation({
    mutationFn: ({ type, id, data }) => reviewRequest(type, id, data),
    onSuccess: () => {
      toast.success("Request handled successfully!");
      onSuccess();
    },
    onError: (e) =>
      toast.error(e.response?.data?.message || "Action failed"),
  });

  // Find inventory for this blood type
  const invItem = Array.isArray(inventory)
    ? inventory.find(
        (i) =>
          i.bloodType === request.bloodType &&
          (i.donationType || "blood") === "blood"
      )
    : null;
  const hasInventory = invItem && invItem.availableBags > 0;

  const handleSubmit = () => {
    if (!method) return toast.error("Choose a fulfillment method first");

    if (method === "inventory") {
      if (!appointmentDate) {
        return toast.error("Please select appointment date and time");
      }
      reviewMut.mutate({
        type: "receive",
        id: request._id,
        data: { 
          status: "Approved", 
          fulfillmentMethod: "inventory",
          appointmentDate: new Date(appointmentDate).toISOString()
        },
      });
    } else if (method === "donor") {
      if (!selectedDonor || !appointmentDate)
        return toast.error("Please select a donor and appointment date");
      reviewMut.mutate({
        type: "receive",
        id: request._id,
        data: {
          status: "Approved",
          fulfillmentMethod: "donor",
          donorId: selectedDonor._id,
          appointmentDate: new Date(appointmentDate).toISOString(),
        },
      });
    } else if (method === "alert") {
      reviewMut.mutate({
        type: "receive",
        id: request._id,
        data: {
          status: "Approved",
          fulfillmentMethod: "alert",
          alertRadius,
        },
      });
    }
  };

  const minDate = new Date().toISOString().slice(0, 16);

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
      <div className="bg-white rounded-2xl w-full max-w-lg shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="bg-gradient-to-r from-[#0060a8] to-[#004e8c] px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2 text-white">
            <MdBloodtype size={20} />
            <h3 className="font-black text-lg">Manage Receive Request</h3>
          </div>
          <button onClick={onClose} className="text-white/70 hover:text-white transition">
            <RiCloseLine size={22} />
          </button>
        </div>

        {/* Request summary */}
        <div className="px-6 pt-5">
          <div className="bg-slate-50 rounded-xl p-4 mb-5 flex items-center gap-3">
            <div
              className={`w-12 h-12 rounded-xl flex items-center justify-center font-black text-sm flex-shrink-0 ${
                request.isUrgent ? "bg-red-600 text-white" : "bg-slate-200 text-slate-700"
              }`}
            >
              {request.bloodType}
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="font-black text-slate-800 text-sm">
                  {request.hospitalId
                    ? request.hospitalId.name
                    : request.userId
                    ? `${request.userId.firstName} ${request.userId.lastName}`
                    : "Anonymous"}
                </span>
                {request.isUrgent && (
                  <span className="text-[10px] font-black text-red-600 bg-red-50 px-2 py-0.5 rounded-full animate-pulse">
                    URGENT
                  </span>
                )}
              </div>
              {request.location?.address && (
                <p className="text-xs text-slate-400 mt-0.5 flex items-center gap-1">
                  <RiMapPinLine size={11} /> {request.location.address}
                </p>
              )}
            </div>
          </div>

          {/* Fulfillment method selection */}
          <p className="text-xs font-black text-slate-400 uppercase tracking-wider mb-3">
            Choose Fulfillment Method
          </p>
          <div className="grid grid-cols-3 gap-3 mb-5">
            {/* Inventory */}
            <button
              onClick={() => setMethod("inventory")}
              className={`p-3 rounded-xl border-2 text-left transition group ${
                method === "inventory"
                  ? "border-blue-500 bg-blue-50"
                  : "border-slate-200 hover:border-blue-300 hover:bg-blue-50/50"
              }`}
            >
              <div className={`w-8 h-8 rounded-lg flex items-center justify-center mb-2 ${
                method === "inventory" ? "bg-blue-100" : "bg-slate-100"
              }`}>
                <RiDatabase2Line size={16} className={method === "inventory" ? "text-blue-600" : "text-slate-500"} />
              </div>
              <p className={`text-xs font-black ${method === "inventory" ? "text-blue-700" : "text-slate-700"}`}>
                Inventory
              </p>
              <p className="text-[10px] text-slate-400 mt-0.5">
                {hasInventory ? (
                  <span className="text-green-600 font-bold">{invItem.availableBags} bags avail.</span>
                ) : (
                  <span className="text-red-500 font-bold">Out of stock</span>
                )}
              </p>
            </button>

            {/* Donor */}
            <button
              onClick={() => setMethod("donor")}
              className={`p-3 rounded-xl border-2 text-left transition group ${
                method === "donor"
                  ? "border-green-500 bg-green-50"
                  : "border-slate-200 hover:border-green-300 hover:bg-green-50/50"
              }`}
            >
              <div className={`w-8 h-8 rounded-lg flex items-center justify-center mb-2 ${
                method === "donor" ? "bg-green-100" : "bg-slate-100"
              }`}>
                <RiUserSearchLine size={16} className={method === "donor" ? "text-green-600" : "text-slate-500"} />
              </div>
              <p className={`text-xs font-black ${method === "donor" ? "text-green-700" : "text-slate-700"}`}>
                Assign Donor
              </p>
              <p className="text-[10px] text-slate-400 mt-0.5">Match eligible donor</p>
            </button>

            {/* Alert */}
            <button
              onClick={() => setMethod("alert")}
              className={`p-3 rounded-xl border-2 text-left transition group ${
                method === "alert"
                  ? "border-orange-500 bg-orange-50"
                  : "border-slate-200 hover:border-orange-300 hover:bg-orange-50/50"
              }`}
            >
              <div className={`w-8 h-8 rounded-lg flex items-center justify-center mb-2 ${
                method === "alert" ? "bg-orange-100" : "bg-slate-100"
              }`}>
                <RiWifiLine size={16} className={method === "alert" ? "text-orange-600" : "text-slate-500"} />
              </div>
              <p className={`text-xs font-black ${method === "alert" ? "text-orange-700" : "text-slate-700"}`}>
                Broadcast Alert
              </p>
              <p className="text-[10px] text-slate-400 mt-0.5">Notify nearby donors</p>
            </button>
          </div>

          {/* Method-specific inputs */}
          {method === "donor" && (
            <div className="space-y-3 mb-4">
              {selectedDonor ? (
                /* Show selected donor with appointment picker */
                <div className="space-y-3">
                  <div className="bg-green-50 border border-green-200 rounded-xl p-4">
                    <div className="flex items-start justify-between mb-2">
                      <div className="flex-1">
                        <p className="text-sm font-bold text-slate-800 mb-1">
                          {selectedDonor.firstName} {selectedDonor.lastName}
                        </p>
                        <div className="flex items-center gap-2 mb-1">
                          <span className="bg-red-600 text-white text-xs font-black px-2 py-0.5 rounded-full">
                            {selectedDonor.bloodType}
                          </span>
                          {selectedDonor.isAvailable && (
                            <span className="bg-green-600 text-white text-[10px] font-black px-2 py-0.5 rounded-full uppercase">
                              Available
                            </span>
                          )}
                        </div>
                        {selectedDonor.email && (
                          <p className="text-xs text-slate-600 flex items-center gap-1">
                            <RiMailLine size={11} /> {selectedDonor.email}
                          </p>
                        )}
                        {selectedDonor.phone && (
                          <p className="text-xs text-slate-600 flex items-center gap-1">
                            <RiPhoneLine size={11} /> {selectedDonor.phone}
                          </p>
                        )}
                      </div>
                      <button
                        onClick={() => setSelectedDonor(null)}
                        className="text-slate-400 hover:text-slate-600 ml-2"
                      >
                        <RiCloseLine size={20} />
                      </button>
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase mb-1.5">
                      Appointment Date & Time *
                    </label>
                    <input
                      type="datetime-local"
                      value={appointmentDate}
                      min={minDate}
                      onChange={(e) => setAppointmentDate(e.target.value)}
                      className="w-full px-3 py-2.5 rounded-xl border border-slate-200 focus:border-green-400 outline-none text-sm"
                    />
                  </div>
                </div>
              ) : (
                /* Show donor selection list */
                <div className="space-y-3">
                  <div className="flex items-center justify-between mb-2">
                    <p className="text-xs font-bold text-slate-500 uppercase">
                      Select Compatible Donor
                    </p>
                    {donorsLoading && (
                      <span className="text-xs text-slate-400">Loading...</span>
                    )}
                  </div>
                  
                  {donorsLoading ? (
                    <div className="flex items-center justify-center py-8">
                      <LoadingSpinner />
                    </div>
                  ) : matchedDonors.length === 0 ? (
                    <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 text-center">
                      <RiUserSearchLine size={32} className="mx-auto text-amber-400 mb-2" />
                      <p className="text-xs text-amber-700 font-bold">No compatible donors found</p>
                      <p className="text-[10px] text-amber-600 mt-1">
                        Try using the broadcast alert option instead
                      </p>
                    </div>
                  ) : (
                    <div className="max-h-64 overflow-y-auto space-y-2 border border-slate-200 rounded-xl p-2">
                      {matchedDonors.map((donor) => (
                        <button
                          key={donor._id}
                          onClick={() => setSelectedDonor(donor)}
                          className="w-full p-3 rounded-xl border border-slate-200 hover:border-green-400 hover:bg-green-50 transition text-left"
                        >
                          <div className="flex items-start justify-between">
                            <div className="flex-1">
                              <p className="text-sm font-bold text-slate-800">
                                {donor.firstName} {donor.lastName}
                              </p>
                              {donor.location?.address && (
                                <p className="text-xs text-slate-500 flex items-center gap-1 mt-0.5">
                                  <RiMapPinLine size={11} />
                                  <span className="truncate max-w-[200px]">
                                    {donor.location.address}
                                  </span>
                                  {donor.distanceKm != null && (
                                    <span className="ml-1 text-[10px] font-bold text-slate-500 bg-slate-100 px-1.5 py-0.5 rounded-md flex-shrink-0">
                                      {donor.distanceKm < 1 ? '< 1 km' : `${donor.distanceKm} km`}
                                    </span>
                                  )}
                                </p>
                              )}
                              {donor.isAvailable && (
                                <span className="inline-block mt-1 text-[10px] font-black text-green-600 bg-green-50 px-2 py-0.5 rounded-full uppercase">
                                  Available
                                </span>
                              )}
                            </div>
                            <span className="bg-red-600 text-white text-xs font-black px-2 py-1 rounded-full ml-2">
                              {donor.bloodType}
                            </span>
                          </div>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {method === "alert" && (
            <div className="mb-4">
              <label className="block text-xs font-bold text-slate-500 uppercase mb-1.5">
                Alert Radius — {alertRadius} km
              </label>
              <input
                type="range"
                min={5}
                max={50}
                step={5}
                value={alertRadius}
                onChange={(e) => setAlertRadius(Number(e.target.value))}
                className="w-full accent-orange-500"
              />
              <div className="flex justify-between text-[10px] text-slate-400 mt-1">
                <span>5 km</span><span>50 km</span>
              </div>
            </div>
          )}

          {method === "inventory" && !hasInventory && (
            <div className="mb-4 bg-red-50 border border-red-200 rounded-xl p-3">
              <p className="text-xs text-red-700 font-bold">
                ⚠️ No {request.bloodType} blood available in your inventory. Choose a different method.
              </p>
            </div>
          )}

          {method === "inventory" && hasInventory && (
            <div className="mb-4">
              <label className="block text-xs font-bold text-slate-500 uppercase mb-1.5">
                Transfusion Appointment Date & Time *
              </label>
              <input 
                type="datetime-local" 
                value={appointmentDate} 
                min={minDate} 
                onChange={(e) => setAppointmentDate(e.target.value)} 
                className="w-full px-3 py-2.5 rounded-xl border border-slate-200 focus:border-blue-400 outline-none text-sm" 
              />
              <p className="text-xs text-slate-500 mt-1.5">Schedule when the patient should come for the transfusion</p>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 pb-6 flex gap-3">
          <button
            onClick={onClose}
            className="flex-1 py-2.5 rounded-xl font-bold text-sm bg-slate-100 hover:bg-slate-200 text-slate-700 transition"
          >
            Cancel
          </button>
          <button
            onClick={handleSubmit}
            disabled={
              !method ||
              reviewMut.isPending ||
              (method === "inventory" && !hasInventory)
            }
            className="flex-1 py-2.5 rounded-xl font-bold text-sm bg-[#0060a8] hover:bg-[#004e8c] text-white transition disabled:opacity-50 flex items-center justify-center gap-2"
          >
            {reviewMut.isPending ? (
              "Processing..."
            ) : (
              <>
                <RiCheckLine size={16} /> Confirm
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

/* ─── Request Card ───────────────────────────────────────────────────── */
const BoardCard = ({ r, onManage, distanceKm }) => {
  const fromHospital = !!r.hospitalId;

  return (
    <div
      className={`bg-white rounded-3xl shadow-sm border transition-all hover:shadow-md ${
        r.isUrgent ? "border-red-250 ring-4 ring-red-50/50" : "border-slate-100"
      }`}
    >
      <div className="p-5">
        {/* Top row */}
        <div className="flex items-start gap-4 mb-4">
          <div
            className={`w-14 h-14 rounded-2xl flex flex-col items-center justify-center shrink-0 font-black ${
              r.isUrgent ? "bg-red-600 text-white animate-pulse-subtle" : "bg-blue-50 text-[#0060a8]"
            }`}
          >
            <span className="text-[9px] uppercase opacity-65">Type</span>
            <span className="text-lg tracking-tighter">{r.bloodType}</span>
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap mb-1">
              {r.isUrgent && (
                <span className="bg-red-100 text-red-650 text-[10px] font-black px-2 py-0.5 rounded uppercase">
                  Urgent
                </span>
              )}
              <span
                className={`text-[10px] font-black px-2 py-0.5 rounded-full uppercase tracking-wider ${
                  r.status === "Pending"
                    ? "bg-yellow-50 text-yellow-700"
                    : r.status === "Matched"
                    ? "bg-blue-50 text-blue-700"
                    : "bg-green-50 text-green-700"
                }`}
              >
                {r.status}
              </span>
            </div>
            <div className="flex items-center gap-1.5 mt-1">
              {fromHospital ? (
                <RiHospitalLine size={14} className="text-[#0060a8] flex-shrink-0" />
              ) : (
                <RiUserLine size={14} className="text-slate-400 flex-shrink-0" />
              )}
              <span className="font-bold text-slate-800 text-sm truncate">
                {fromHospital
                  ? r.hospitalId?.name
                  : r.userId
                  ? `${r.userId.firstName} ${r.userId.lastName}`
                  : "Anonymous"}
              </span>
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                {fromHospital ? "(Hospital)" : "(Patient)"}
              </span>
            </div>
            {r.patientName && (
              <p className="text-xs text-slate-500 mt-1">
                Patient: <strong className="text-slate-700">{r.patientName}</strong>
              </p>
            )}
          </div>
        </div>

        {/* Details */}
        <div className="space-y-2 text-xs text-slate-500 mb-3 border-t border-slate-50 pt-3">
          {r.location?.address && (
            <div className="flex items-center gap-2 font-medium">
              <RiMapPinLine size={14} className="text-[#0060a8] flex-shrink-0" />
              <span className="truncate text-slate-650">{r.location.address}</span>
              {distanceKm != null && (
                <span className="ml-1 text-[10px] font-bold text-slate-500 bg-slate-100 px-1.5 py-0.5 rounded-md flex-shrink-0">
                  {distanceKm < 1 ? '< 1 km away' : `${distanceKm.toFixed(1)} km away`}
                </span>
              )}
            </div>
          )}
          {r.receivedDate && (
            <div className="flex items-center gap-2 font-medium">
              <RiCalendarLine size={14} className="text-slate-400 flex-shrink-0" />
              <span className="text-slate-650">
                Needed by:{" "}
                <strong className="text-slate-800">{fmt(r.receivedDate)}</strong>
              </span>
            </div>
          )}
          <div className="flex items-center gap-2 font-medium text-slate-400">
            <RiTimeLine size={14} className="flex-shrink-0" />
            <span>Posted {fmt(r.createdAt)}</span>
          </div>
        </div>

        {r.notes && (
          <div className="bg-slate-50 rounded-xl p-3 flex items-start gap-2 mb-3 border border-slate-100">
            <RiStickyNoteLine size={13} className="text-slate-400 flex-shrink-0 mt-0.5" />
            <p className="text-xs text-slate-600 leading-relaxed italic">{r.notes}</p>
          </div>
        )}

        {/* Contact */}
        <div className="flex flex-wrap gap-2 pt-1">
          {(fromHospital ? r.hospitalId?.email : r.userId?.email) && (
            <div className="flex items-center gap-1.5 bg-slate-50 px-2.5 py-1 rounded-lg text-[10px] text-slate-600 border border-slate-100 font-medium">
              <RiMailLine size={12} className="text-[#0060a8]" />
              {fromHospital ? r.hospitalId.email : r.userId.email}
            </div>
          )}
          {(fromHospital ? r.hospitalId?.phone : r.userId?.phone) && (
            <div className="flex items-center gap-1.5 bg-slate-50 px-2.5 py-1 rounded-lg text-[10px] text-slate-600 border border-slate-100 font-medium">
              <RiPhoneLine size={12} className="text-[#0060a8]" />
              {fromHospital ? r.hospitalId.phone : r.userId.phone}
            </div>
          )}
        </div>
      </div>

      {/* Action footer */}
      <div className="border-t border-slate-100 px-5 py-3.5 flex items-center justify-between bg-slate-50/30 rounded-b-3xl">
        {r.status !== "Pending" ? (
          <span className="text-xs text-green-600 font-black flex items-center gap-1">
            ✓ {r.status === "Matched" ? "Donor Matched" : r.status === "Approved" ? "Approved" : r.status}
          </span>
        ) : (
          <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Awaiting Hospital action</span>
        )}
        {r.status === "Pending" && (
          <button
            onClick={() => onManage(r)}
            className="ml-auto flex items-center gap-2 bg-[#0060a8] hover:bg-[#004e8c] text-white text-xs font-black px-5 py-2.5 rounded-xl transition-all hover:scale-105 active:scale-95 shadow-md shadow-blue-100"
          >
            Manage <RiArrowRightLine size={14} />
          </button>
        )}
      </div>
    </div>
  );
};

/* ─── Main Page ──────────────────────────────────────────────────────── */
const HospitalBloodBoardPage = () => {
  const user = useAuthStore((s) => s.user)
  const [filter, setFilter] = useState("All");
  const [urgentOnly, setUrgentOnly] = useState(false);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [manageTarget, setManageTarget] = useState(null);
  const [radius, setRadius] = useState(30);
  const [debouncedRadius, setDebouncedRadius] = useState(30);
  const PER_PAGE = 8;
  const qc = useQueryClient();

  useEffect(() => {
    const t = setTimeout(() => setDebouncedRadius(radius), 500);
    return () => clearTimeout(t);
  }, [radius]);

  const coords = user?.location?.coordinates // GeoJSON [lng, lat]
  const hospitalLng = coords?.[0]
  const hospitalLat = coords?.[1]
  const hasLocation = hospitalLat && hospitalLng && hospitalLat !== 0 && hospitalLng !== 0
  const boardParams = hasLocation ? { lat: hospitalLat, lng: hospitalLng, radius: debouncedRadius } : {}

  const { data: boardData, isLoading, refetch, isFetching } = useQuery({
    queryKey: ["hospital-blood-board", hospitalLat, hospitalLng, debouncedRadius],
    queryFn: () => getPublicBoard(boardParams),
    refetchInterval: 30000,
    placeholderData: keepPreviousData,
  });

  const { data: invData } = useQuery({
    queryKey: ["inventory"],
    queryFn: getInventory,
  });

  const rawInventory = Array.isArray(invData?.data) ? invData.data : [];

  const all = Array.isArray(boardData?.data)
    ? boardData.data
    : Array.isArray(boardData)
    ? boardData
    : [];

  const requests = all.filter((r) => {
    if (urgentOnly && !r.isUrgent) return false;
    if (filter !== "All" && r.bloodType !== filter) return false;
    if (search) {
      const name = (r.hospitalId ? r.hospitalId.name : r.userId ? `${r.userId.firstName} ${r.userId.lastName}` : "Anonymous").toLowerCase();
      const email = (r.hospitalId ? r.hospitalId.email : r.userId?.email || '').toLowerCase();
      const patient = (r.patientName || "").toLowerCase();
      const notes = (r.notes || "").toLowerCase();
      const sTerm = search.toLowerCase();
      if (!name.includes(sTerm) && !email.includes(sTerm) && !patient.includes(sTerm) && !notes.includes(sTerm)) return false;
    }
    return true;
  });

  useEffect(() => {
    setPage(1);
  }, [filter, urgentOnly, search]);

  const totalPages = Math.ceil(requests.length / PER_PAGE);
  const paginated = requests.slice((page - 1) * PER_PAGE, page * PER_PAGE);

  const pending = all.filter((r) => r.status === "Pending").length;
  const urgent = all.filter((r) => r.isUrgent && r.status === "Pending").length;
  const matched = all.filter((r) => r.status === "Matched").length;

  if (isLoading) return <LoadingSpinner fullPage />;

  return (
    <div className="space-y-6 pb-8 animate-fadeIn">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black text-slate-800 tracking-tight">
            Blood Board
          </h1>
          <p className="text-slate-400 text-sm mt-1">
            Live public receive requests — take action directly from here.
          </p>
        </div>
        <button
          onClick={() => refetch()}
          disabled={isFetching}
          className="flex items-center gap-2 border border-slate-200 text-slate-650 text-xs font-black px-4 py-2.5 bg-white rounded-xl hover:bg-slate-50 transition disabled:opacity-50 shadow-sm"
        >
          <RiRefreshLine size={15} className={isFetching ? "animate-spin" : ""} />
          Refresh
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4">
        <div className="bg-white rounded-3xl p-5 border border-slate-100 shadow-sm text-center">
          <p className="text-3xl font-black text-yellow-600 tracking-tight">{pending}</p>
          <p className="text-[10px] font-black uppercase text-slate-400 mt-1 tracking-wider">Pending</p>
        </div>
        <div className="bg-white rounded-3xl p-5 border border-red-100 shadow-sm text-center bg-red-50/10">
          <p className="text-3xl font-black text-red-600 tracking-tight">{urgent}</p>
          <p className="text-[10px] font-black uppercase text-slate-450 mt-1 tracking-wider">Urgent</p>
        </div>
        <div className="bg-white rounded-3xl p-5 border border-green-150 shadow-sm text-center">
          <p className="text-3xl font-black text-green-600 tracking-tight">{matched}</p>
          <p className="text-[10px] font-black uppercase text-slate-400 mt-1 tracking-wider">Matched</p>
        </div>
      </div>

      {/* Filters & Search */}
      <div className="space-y-3 bg-white p-4 rounded-3xl border border-slate-100 shadow-sm">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-2">
            {BLOOD_TYPES.map((t) => (
              <button
                key={t}
                onClick={() => setFilter(t)}
                className={`px-4 py-2 rounded-xl text-xs font-black transition ${
                  filter === t
                    ? "bg-[#0060a8] text-white shadow-sm"
                    : "bg-slate-50 border border-slate-100 text-slate-600 hover:border-blue-250 hover:bg-white"
                }`}
              >
                {t}
              </button>
            ))}
            <button
              onClick={() => setUrgentOnly(!urgentOnly)}
              className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-black transition border ${
                urgentOnly
                  ? "bg-red-650 text-white border-red-650 shadow-sm"
                  : "bg-slate-50 border-slate-100 text-slate-600 hover:border-red-300 hover:bg-white"
              }`}
            >
              <RiAlertLine size={13} /> Urgent Only
            </button>
          </div>

          <div className="relative w-full md:w-72">
            <RiSearchLine className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search patient, notes..."
              className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 placeholder:text-slate-400 outline-none text-xs focus:border-[#0060a8] focus:bg-white transition"
            />
          </div>
        </div>

        {hasLocation && (
          <div className="flex items-center gap-4 pt-2 border-t border-slate-100">
            <RiMapPinLine size={15} className="text-[#0060a8] flex-shrink-0" />
            <div className="flex-1">
              <div className="flex items-center justify-between mb-1">
                <label className="text-xs font-bold text-slate-600">Search Radius</label>
                <span className="text-xs font-black text-[#0060a8] bg-blue-50 px-2 py-0.5 rounded-full flex items-center gap-1.5">
                  {radius} km {radius <= 30 ? '· Emergency default' : '· Extended'}
                  {isFetching && (
                    <span className="w-2.5 h-2.5 border-2 border-[#0060a8] border-t-transparent rounded-full animate-spin inline-block" />
                  )}
                </span>
              </div>
              <input
                type="range"
                min={5}
                max={100}
                step={5}
                value={radius}
                onChange={(e) => setRadius(Number(e.target.value))}
                className="w-full accent-[#0060a8] h-1.5"
              />
              <div className="flex justify-between text-[10px] text-slate-400 mt-1">
                <span>5 km</span><span>100 km</span>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Cards */}
      {requests.length === 0 ? (
        <EmptyState
          icon={RiDropLine}
          title="No requests found"
          message="No active blood requests match your filters."
        />
      ) : (
        <>
          <div className="grid md:grid-cols-2 gap-4">
            {paginated.map((r) => (
              <BoardCard
                key={r._id}
                r={r}
                inventory={rawInventory}
                onManage={setManageTarget}
                distanceKm={r.distanceKm}
              />
            ))}
          </div>
          <Pagination page={page} totalPages={totalPages} onPageChange={setPage} theme="hospital" />
        </>
      )}

      {/* Fulfillment Modal */}
      {manageTarget && (
        <HospitalFulfillModal
          request={manageTarget}
          inventory={rawInventory}
          onClose={() => setManageTarget(null)}
          onSuccess={() => {
            setManageTarget(null);
            qc.invalidateQueries({ queryKey: ["hospital-blood-board"] });
          }}
        />
      )}
    </div>
  );
};

export default HospitalBloodBoardPage;
