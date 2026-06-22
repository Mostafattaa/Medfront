import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  RiArrowRightLine,
  RiDropLine,
  RiTestTubeLine,
  RiMapPinLine,
  RiTimeLine,
  RiPhoneLine,
  RiMailLine,
  RiLoginBoxLine,
  RiHospitalLine,
  RiUserLine,
  RiCalendarLine,
  RiStickyNoteLine,
  RiHeartLine,
  RiCheckLine,
  RiCloseLine,
  RiDatabase2Line,
  RiUserSearchLine,
  RiWifiLine,
} from "react-icons/ri";
import { MdBloodtype } from "react-icons/md";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  getBloodBoard,
  acceptBloodBoardRequest,
  bookAppointment,
  getProfile,
} from "../api/user.api";
import {
  getHospitalProfile,
  reviewRequest,
  getInventory,
  getMatchedDonors,
} from "../api/hospital.api";
import useAuthStore from "../store/authStore";
import toast from "react-hot-toast";
import LoadingSpinner from "../components/shared/LoadingSpinner";
import EmptyState from "../components/shared/EmptyState";

const BLOOD_TYPES = ["O-", "O+", "A-", "A+", "B-", "B+", "AB-", "AB+"];

const BLOOD_DONATE_TO = {
  "O-": ["O-", "O+", "A-", "A+", "B-", "B+", "AB-", "AB+"],
  "O+": ["O+", "A+", "B+", "AB+"],
  "A-": ["A-", "A+", "AB-", "AB+"],
  "A+": ["A+", "AB+"],
  "B-": ["B-", "B+", "AB-", "AB+"],
  "B+": ["B+", "AB+"],
  "AB-": ["AB-", "AB+"],
  "AB+": ["AB+"],
};
const BLOOD_RECEIVE_FROM = {
  "O-": ["O-"],
  "O+": ["O-", "O+"],
  "A-": ["O-", "A-"],
  "A+": ["O-", "O+", "A-", "A+"],
  "B-": ["O-", "B-"],
  "B+": ["O-", "O+", "B-", "B+"],
  "AB-": ["O-", "A-", "B-", "AB-"],
  "AB+": ["O-", "O+", "A-", "A+", "B-", "B+", "AB-", "AB+"],
};
const PLASMA_DONATE_TO = {
  AB: ["AB", "A", "B", "O"],
  A: ["A", "O"],
  B: ["B", "O"],
  O: ["O"],
};
const toABO = (bt) => bt.replace("+", "").replace("-", "");

const ELIGIBILITY_RULES = [
  { label: "Minimum Age", blood: "18 years", plasma: "18 years" },
  { label: "Maximum Age", blood: "65 years", plasma: "No limit" },
  { label: "Minimum Weight", blood: "50 kg", plasma: "50 kg" },
  {
    label: "Hemoglobin",
    blood: "≥13.0 g/dL (M) / ≥12.5 g/dL (F)",
    plasma: "Not required",
  },
  { label: "Protein Level", blood: "Not required", plasma: "≥6.0 g/dL" },
  {
    label: "Wait Between Donations",
    blood: "56 days (8 weeks)",
    plasma: "7 days",
  },
  { label: "Max Per Year", blood: "~6 times", plasma: "24 times" },
  {
    label: "Donation Duration",
    blood: "8–10 minutes",
    plasma: "45–60 minutes",
  },
];

/* ── Hospital Fulfillment Modal ──────────────────────────────────────── */
const BloodFinderFulfillModal = ({ request, inventory, onClose, onSuccess }) => {
  const [method, setMethod] = useState(null);
  const [alertRadius, setAlertRadius] = useState(20);
  const [selectedDonor, setSelectedDonor] = useState(null);
  const [appointmentDate, setAppointmentDate] = useState("");

  // Fetch matched donors when donor method is selected
  const { data: matchedDonorsData, isLoading: donorsLoading } = useQuery({
    queryKey: ["matched-donors-for-blood-finder", request.bloodType],
    queryFn: () => getMatchedDonors({ bloodType: request.bloodType }),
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
          appointmentDate: new Date(appointmentDate).toISOString()
        },
      });
    } else if (method === "alert") {
      reviewMut.mutate({
        type: "receive",
        id: request._id,
        data: { status: "Approved", fulfillmentMethod: "alert", alertRadius },
      });
    }
  };

  const minDate = new Date().toISOString().slice(0, 16);

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
      <div className="bg-white rounded-2xl w-full max-w-lg shadow-2xl overflow-hidden">
        <div className="bg-gradient-to-r from-[#0060a8] to-[#004e8c] px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2 text-white">
            <MdBloodtype size={20} />
            <h3 className="font-black text-lg">Manage Receive Request</h3>
          </div>
          <button onClick={onClose} className="text-white/70 hover:text-white transition">
            <RiCloseLine size={22} />
          </button>
        </div>

        <div className="px-6 pt-5">
          {/* Summary */}
          <div className="bg-slate-50 rounded-xl p-4 mb-5 flex items-center gap-3">
            <div className={`w-12 h-12 rounded-xl flex items-center justify-center font-black text-sm flex-shrink-0 ${request.isUrgent ? "bg-red-600 text-white" : "bg-slate-200 text-slate-700"}`}>
              {request.bloodType}
            </div>
            <div>
              <p className="font-black text-slate-800 text-sm">
                {request.hospitalId?.name || (request.userId ? `${request.userId.firstName} ${request.userId.lastName}` : "Anonymous")}
              </p>
              {request.location?.address && (
                <p className="text-xs text-slate-400 mt-0.5 flex items-center gap-1">
                  <RiMapPinLine size={11} /> {request.location.address}
                </p>
              )}
            </div>
          </div>

          <p className="text-xs font-black text-slate-400 uppercase tracking-wider mb-3">Choose Fulfillment Method</p>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-5">
            {/* Inventory */}
            <button
              onClick={() => setMethod("inventory")}
              className={`p-3 rounded-xl border-2 text-left transition ${method === "inventory" ? "border-blue-500 bg-blue-50" : "border-slate-200 hover:border-blue-300 hover:bg-blue-50/50"}`}
            >
              <div className={`w-8 h-8 rounded-lg flex items-center justify-center mb-2 ${method === "inventory" ? "bg-blue-100" : "bg-slate-100"}`}>
                <RiDatabase2Line size={16} className={method === "inventory" ? "text-blue-600" : "text-slate-500"} />
              </div>
              <p className={`text-xs font-black ${method === "inventory" ? "text-blue-700" : "text-slate-700"}`}>Inventory</p>
              <p className="text-[10px] text-slate-400 mt-0.5">
                {hasInventory
                  ? <span className="text-green-600 font-bold">{invItem.availableBags} bags avail.</span>
                  : <span className="text-red-500 font-bold">Out of stock</span>}
              </p>
            </button>
            {/* Donor */}
            <button
              onClick={() => setMethod("donor")}
              className={`p-3 rounded-xl border-2 text-left transition ${method === "donor" ? "border-green-500 bg-green-50" : "border-slate-200 hover:border-green-300 hover:bg-green-50/50"}`}
            >
              <div className={`w-8 h-8 rounded-lg flex items-center justify-center mb-2 ${method === "donor" ? "bg-green-100" : "bg-slate-100"}`}>
                <RiUserSearchLine size={16} className={method === "donor" ? "text-green-600" : "text-slate-500"} />
              </div>
              <p className={`text-xs font-black ${method === "donor" ? "text-green-700" : "text-slate-700"}`}>Assign Donor</p>
              <p className="text-[10px] text-slate-400 mt-0.5">Match eligible donor</p>
            </button>
            {/* Alert */}
            <button
              onClick={() => setMethod("alert")}
              className={`p-3 rounded-xl border-2 text-left transition ${method === "alert" ? "border-orange-500 bg-orange-50" : "border-slate-200 hover:border-orange-300 hover:bg-orange-50/50"}`}
            >
              <div className={`w-8 h-8 rounded-lg flex items-center justify-center mb-2 ${method === "alert" ? "bg-orange-100" : "bg-slate-100"}`}>
                <RiWifiLine size={16} className={method === "alert" ? "text-orange-600" : "text-slate-500"} />
              </div>
              <p className={`text-xs font-black ${method === "alert" ? "text-orange-700" : "text-slate-700"}`}>Broadcast</p>
              <p className="text-[10px] text-slate-400 mt-0.5">Notify nearby donors</p>
            </button>
          </div>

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
                                  {donor.location.address.substring(0, 40)}
                                  {donor.location.address.length > 40 && "..."}
                                  {donor.distanceKm !== undefined ? ` — ${donor.distanceKm.toFixed(1)} km away` : ""}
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
              <label className="block text-xs font-bold text-slate-500 uppercase mb-1.5">Alert Radius — {alertRadius} km</label>
              <input type="range" min={5} max={50} step={5} value={alertRadius} onChange={(e) => setAlertRadius(Number(e.target.value))} className="w-full accent-orange-500" />
              <div className="flex justify-between text-[10px] text-slate-400 mt-1"><span>5 km</span><span>50 km</span></div>
            </div>
          )}

          {method === "inventory" && !hasInventory && (
            <div className="mb-4 bg-red-50 border border-red-200 rounded-xl p-3">
              <p className="text-xs text-red-700 font-bold">⚠️ No {request.bloodType} blood in your inventory. Choose a different method.</p>
            </div>
          )}

          {method === "inventory" && hasInventory && (
            <div className="mb-4">
              <label className="block text-xs font-bold text-slate-500 uppercase mb-1.5">Transfusion Appointment Date & Time *</label>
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

        <div className="px-6 pb-6 flex gap-3">
          <button onClick={onClose} className="flex-1 py-2.5 rounded-xl font-bold text-sm bg-slate-100 hover:bg-slate-200 text-slate-700 transition">Cancel</button>
          <button
            onClick={handleSubmit}
            disabled={!method || reviewMut.isPending || (method === "inventory" && !hasInventory)}
            className="flex-1 py-2.5 rounded-xl font-bold text-sm bg-[#0060a8] hover:bg-[#004e8c] text-white transition disabled:opacity-50 flex items-center justify-center gap-2"
          >
            {reviewMut.isPending ? "Processing..." : <><RiCheckLine size={16} /> Confirm</>}
          </button>
        </div>
      </div>
    </div>
  );
};

/* ── Donor Modal (for Users) ─────────────────────────────────────────── */
const BloodFinderDonateModal = ({ request, onClose, onSuccess }) => {
  const qc = useQueryClient();
  const [date, setDate] = useState("");
  const [donationType, setDonationType] = useState("blood");

  const acceptMut = useMutation({ mutationFn: acceptBloodBoardRequest });
  const bookMut = useMutation({ mutationFn: bookAppointment });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!date) return toast.error("Please choose an appointment date");
    try {
      await acceptMut.mutateAsync(request._id);
      await bookMut.mutateAsync({
        date,
        donationType,
        notes: `Responding to blood board request — ${request.bloodType} needed${request.location?.address ? ` at ${request.location.address}` : ""}`,
        ...(request.hospitalId?._id && { hospitalId: request.hospitalId._id }),
      });
      qc.invalidateQueries({ queryKey: ["blood-board"] });
      qc.invalidateQueries({ queryKey: ["appointments"] });
      toast.success("Thank you! Request accepted and appointment booked.");
      onSuccess();
    } catch (err) {
      toast.error(err.response?.data?.message || "Something went wrong");
    }
  };

  const isPending = acceptMut.isPending || bookMut.isPending;
  const minDate = new Date().toISOString().slice(0, 16);

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm">
      <div className="bg-white rounded-2xl w-full max-w-md shadow-2xl overflow-hidden">
        <div className="bg-gradient-to-r from-red-600 to-red-700 px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2 text-white">
            <RiHeartLine size={20} />
            <h3 className="font-black text-lg">Confirm Donation</h3>
          </div>
          <button onClick={onClose} className="text-white/70 hover:text-white transition">
            <RiCloseLine size={22} />
          </button>
        </div>
        <div className="px-6 pt-5 pb-3">
          <div className="bg-slate-50 rounded-xl p-4 mb-5 space-y-2">
            <p className="text-xs font-black text-slate-400 uppercase tracking-wide mb-2">Request</p>
            <div className="flex items-center gap-2">
              <span className="bg-red-600 text-white text-sm font-black px-3 py-1 rounded-full">{request.bloodType}</span>
              {request.isUrgent && <span className="text-[10px] font-black text-red-600 bg-red-50 px-2 py-0.5 rounded-full">EMERGENCY</span>}
            </div>
            {request.location?.address && (
              <p className="text-xs text-slate-500 flex items-center gap-1">
                <RiMapPinLine size={12} /> {request.location.address}
              </p>
            )}
            {request.receivedDate && (
              <p className="text-xs text-slate-500 flex items-center gap-1">
                <RiCalendarLine size={12} /> Needed by: {new Date(request.receivedDate).toLocaleDateString()}
              </p>
            )}
          </div>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase mb-1.5">Your Available Date & Time *</label>
              <input type="datetime-local" value={date} min={minDate} onChange={(e) => setDate(e.target.value)} required className="w-full px-3 py-2.5 rounded-xl border border-slate-200 focus:border-red-400 outline-none text-sm" />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase mb-2">Donation Type</label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {[{ value: "blood", label: "Blood", sub: "450ml · 56-day wait" }, { value: "plasma", label: "Plasma", sub: "600ml · 7-day wait" }].map(({ value, label, sub }) => (
                  <button key={value} type="button" onClick={() => setDonationType(value)}
                    className={`p-3 rounded-xl border-2 text-left transition ${donationType === value ? (value === "blood" ? "border-red-500 bg-red-50" : "border-purple-500 bg-purple-50") : "border-slate-200 hover:border-slate-300"}`}>
                    <p className={`text-sm font-bold ${donationType === value ? (value === "blood" ? "text-red-600" : "text-purple-600") : "text-slate-700"}`}>{label}</p>
                    <p className="text-[10px] text-slate-400">{sub}</p>
                  </button>
                ))}
              </div>
            </div>
            <div className="flex gap-3 pt-1">
              <button type="button" onClick={onClose} className="flex-1 py-2.5 rounded-xl font-bold text-sm bg-slate-100 hover:bg-slate-200 text-slate-700 transition">Cancel</button>
              <button type="submit" disabled={isPending} className="flex-1 py-2.5 rounded-xl font-bold text-sm bg-red-600 hover:bg-red-700 text-white transition disabled:opacity-60 flex items-center justify-center gap-2">
                {isPending ? "Processing..." : <><RiCheckLine size={16} /> Confirm & Book</>}
              </button>
            </div>
          </form>
        </div>
        <div className="h-4" />
      </div>
    </div>
  );
};

export default function BloodFinderPage() {
  const [selected, setSelected] = useState(null);
  const [donateTarget, setDonateTarget] = useState(null);   // user donate modal
  const [manageTarget, setManageTarget] = useState(null);   // hospital fulfillment modal
  const { accessToken, user: storeUser, role } = useAuthStore();
  const isLoggedIn = !!accessToken;
  const isHospital = role === "Hospital";
  const navigate = useNavigate();
  const qc = useQueryClient();

  const { data: profileData } = useQuery({
    queryKey: ["profile"],
    queryFn: isHospital ? getHospitalProfile : getProfile,
    enabled: isLoggedIn,
  });

  // Declare user BEFORE any hook that references it in queryKey
  const user = profileData?.data || storeUser;

  const { data: boardData, isLoading: boardLoading } = useQuery({
    queryKey: ["blood-board", user?.location?.coordinates],
    queryFn: () => {
      const params = {};
      if (user?.location?.coordinates?.length === 2) {
        params.lng = user.location.coordinates[0];
        params.lat = user.location.coordinates[1];
      }
      return getBloodBoard(params);
    },
    refetchInterval: 30000,
  });

  // Hospital inventory (needed for fulfillment modal)
  const { data: invData } = useQuery({
    queryKey: ["inventory"],
    queryFn: getInventory,
    enabled: isHospital,
  });
  const rawInventory = Array.isArray(invData?.data) ? invData.data : [];

  const handleDonate = (req) => {
    if (!isLoggedIn) {
      toast("Please log in to donate blood.", { icon: "🔐" });
      navigate("/login");
      return;
    }
    setDonateTarget(req);
  };

  const handleManage = (req) => {
    setManageTarget(req);
  };

  const abo = selected ? toABO(selected) : null;
  const donateTo = selected ? BLOOD_DONATE_TO[selected] : [];
  const receiveFrom = selected ? BLOOD_RECEIVE_FROM[selected] : [];
  const plasmaDonateTo = abo ? PLASMA_DONATE_TO[abo] || [] : [];

  const requests = Array.isArray(boardData?.data) ? boardData.data : Array.isArray(boardData) ? boardData : [];

  const checkCompatibility = (donorType, patientType) => {
    if (!donorType || !patientType) return false;
    return BLOOD_DONATE_TO[donorType]?.includes(patientType);
  };

  return (
    <div className="min-h-screen bg-gray-50 font-sans">
      {/* Hero */}
      <section className="bg-[#1a1a2e] py-12 sm:py-16 px-4 sm:px-6">
        <div className="max-w-3xl mx-auto text-center">
          <span className="inline-block bg-red-600/20 border border-red-500/30 text-red-400 text-[10px] sm:text-xs font-black px-4 py-1.5 rounded-full mb-5 uppercase tracking-widest">
            Blood Finder
          </span>
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-black text-white mb-4 tracking-tighter">
            Find Your Blood Compatibility
          </h1>
          <p className="text-white/60 text-sm sm:text-base max-w-2xl mx-auto leading-relaxed">
            Select your blood type below to instantly see who you can donate to and
            receive from across the MedBridge platform.
          </p>
        </div>
      </section>

      {/* Eligibility Status Banner — logged-in Users only */}
      {isLoggedIn && !isHospital && (
        <div className="max-w-3xl mx-auto px-4 sm:px-6 -mt-8 relative z-10">
          {!user?.hasMedicalRecord ? (
            <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-lg">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-amber-100 rounded-full flex items-center justify-center">
                  <RiTestTubeLine size={20} className="text-amber-600" />
                </div>
                <div>
                  <p className="text-sm font-black text-amber-900">Medical Record Incomplete</p>
                  <p className="text-xs text-amber-700">Please complete your record to see your eligibility status.</p>
                </div>
              </div>
              <Link to="/medical-record" className="w-full sm:w-auto text-center bg-amber-600 text-white text-xs font-bold px-4 py-2.5 rounded-xl hover:bg-amber-700 transition shrink-0">
                Complete Now
              </Link>
            </div>
          ) : (
            <div className={`rounded-2xl p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-lg border ${user.bloodEligible ? "bg-green-600 border-green-500 text-white" : "bg-white border-red-100 text-slate-800"}`}>
              <div className="flex items-center gap-4">
                <div className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 ${user.bloodEligible ? "bg-white/20" : "bg-red-50"}`}>
                  <RiDropLine size={24} className={user.bloodEligible ? "text-white" : "text-red-600"} />
                </div>
                <div>
                  <p className={`text-base font-black ${user.bloodEligible ? "text-white" : "text-slate-900"}`}>
                    {user.bloodEligible ? "You are Eligible to Donate!" : "Eligibility: Rest Period Active"}
                  </p>
                  <p className={`text-xs ${user.bloodEligible ? "text-white/80" : "text-slate-500"}`}>
                    {user.bloodEligible ? `Matching with requests for ${user.bloodType} donors.` : user.bloodEligibilityReason}
                  </p>
                </div>
              </div>
              {!user.bloodEligible && user.nextBloodEligibleDate && (
                <div className="text-right hidden sm:block">
                  <span className="text-[10px] font-bold uppercase text-slate-400 block">Next Available</span>
                  <span className="text-sm font-black text-red-600">
                    {new Date(user.nextBloodEligibleDate).toLocaleDateString("en-EG", { day: "numeric", month: "short" })}
                  </span>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* Hospital Banner */}
      {isLoggedIn && isHospital && (
        <div className="max-w-3xl mx-auto px-4 sm:px-6 -mt-8 relative z-10">
          <div className="bg-[#0060a8] rounded-2xl p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-lg">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center">
                <RiHospitalLine size={20} className="text-white" />
              </div>
              <div>
                <p className="text-sm font-black text-white">Hospital Mode Active</p>
                <p className="text-xs text-white/70">Click &quot;Manage&quot; on any Pending request to approve it via inventory, donor, or alert.</p>
              </div>
            </div>
            <Link to="/hospital/blood-board" className="w-full sm:w-auto text-center bg-white text-[#0060a8] text-xs font-black px-4 py-2.5 rounded-xl hover:bg-blue-50 transition flex-shrink-0">
              Full Board →
            </Link>
          </div>
        </div>
      )}

      {/* Blood type selector */}
      <section className="py-10 px-4 sm:px-6">
        <div className="max-w-3xl mx-auto">
          <h2 className="text-lg font-black text-gray-700 mb-4 text-center">Select Your Blood Type</h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-8 gap-2 sm:gap-3">
            {BLOOD_TYPES.map((bt) => (
              <button
                key={bt}
                onClick={() => setSelected(bt === selected ? null : bt)}
                className={`py-3 sm:py-4 rounded-2xl font-black text-xs sm:text-sm transition-all border-2 ${
                  selected === bt
                    ? "bg-red-600 text-white border-red-600 shadow-lg scale-105"
                    : "bg-white text-gray-700 border-gray-200 hover:border-red-300 hover:text-red-600"
                }`}
              >
                {bt}
              </button>
            ))}
          </div>

          {selected && (
            <div className="mt-8 grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="bg-white rounded-2xl p-4 sm:p-6 border border-gray-100 shadow-sm">
                <div className="flex items-center gap-2 mb-4">
                  <div className="w-8 h-8 bg-red-100 rounded-lg flex items-center justify-center flex-shrink-0">
                    <RiDropLine size={16} className="text-red-600" />
                  </div>
                  <h3 className="font-black text-gray-900 text-sm">Donate Blood To</h3>
                </div>
                <div className="flex flex-wrap gap-2">
                  {donateTo.map((bt) => (
                    <span key={bt} className={`px-3 py-1.5 rounded-full text-sm font-bold ${bt === selected ? "bg-red-600 text-white" : "bg-red-50 text-red-700"}`}>{bt}</span>
                  ))}
                </div>
              </div>
              <div className="bg-white rounded-2xl p-4 sm:p-6 border border-gray-100 shadow-sm">
                <div className="flex items-center gap-2 mb-4">
                  <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center flex-shrink-0">
                    <RiDropLine size={16} className="text-blue-600" />
                  </div>
                  <h3 className="font-black text-gray-900 text-sm">Receive Blood From</h3>
                </div>
                <div className="flex flex-wrap gap-2">
                  {receiveFrom.map((bt) => (
                    <span key={bt} className={`px-3 py-1.5 rounded-full text-sm font-bold ${bt === selected ? "bg-blue-600 text-white" : "bg-blue-50 text-blue-700"}`}>{bt}</span>
                  ))}
                </div>
              </div>
              <div className="bg-white rounded-2xl p-4 sm:p-6 border border-gray-100 shadow-sm">
                <div className="flex items-center gap-2 mb-4">
                  <div className="w-8 h-8 bg-violet-100 rounded-lg flex items-center justify-center flex-shrink-0">
                    <RiTestTubeLine size={16} className="text-violet-600" />
                  </div>
                  <h3 className="font-black text-gray-900 text-sm">Donate Plasma To</h3>
                </div>
                <div className="flex flex-wrap gap-2">
                  {plasmaDonateTo.map((bt) => (
                    <span key={bt} className={`px-3 py-1.5 rounded-full text-sm font-bold ${bt === abo ? "bg-violet-600 text-white" : "bg-violet-50 text-violet-700"}`}>{bt}</span>
                  ))}
                </div>
                <p className="text-xs text-gray-400 mt-3">Plasma uses ABO only — Rh factor (±) doesn&apos;t matter</p>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Live Blood Board */}
      <section className="py-10 px-4 sm:px-6">
        <div className="max-w-3xl mx-auto">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-8">
            <div>
              <h2 className="text-2xl font-black text-gray-900">Live Blood Board</h2>
              <p className="text-gray-500 text-sm">Urgent requests from patients and hospitals near you</p>
            </div>
            <div className="self-start sm:text-right">
              <span className="text-[10px] font-black uppercase text-gray-400 block mb-1">Status</span>
              <div className="flex items-center gap-1.5 text-green-600 font-bold text-xs bg-green-50 px-3 py-1 rounded-full">
                <div className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse" />
                Live Polling
              </div>
            </div>
          </div>

          {/* Guest CTA */}
          {!isLoggedIn && (
            <div className="mb-6 bg-blue-50 border border-blue-100 rounded-2xl p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center shrink-0">
                  <RiLoginBoxLine size={20} className="text-blue-600" />
                </div>
                <p className="text-sm text-blue-800">
                  <span className="font-black">Want to donate?</span> Log in to respond to requests and save lives.
                </p>
              </div>
              <Link to="/login" className="w-full sm:w-auto text-center shrink-0 bg-blue-600 text-white text-xs font-bold px-4 py-2.5 rounded-xl hover:bg-blue-700 transition">Log In</Link>
            </div>
          )}

          {boardLoading ? (
            <LoadingSpinner />
          ) : requests.length === 0 ? (
            <EmptyState icon={RiDropLine} title="Board is Clear" message="No pending blood requests right now. Check back soon." />
          ) : (
            <div className="grid gap-4">
              {requests.map((req) => {
                const isCompatible = isLoggedIn && !isHospital
                  ? checkCompatibility(user?.bloodType, req.bloodType)
                  : null;
                const isEligible = isLoggedIn && !isHospital ? user?.bloodEligible : null;
                const canAccept = isLoggedIn && !isHospital && isCompatible && isEligible && req.status === "Pending";
                const fromHospital = !!req.hospitalId;

                return (
                  <div
                    key={req._id}
                    className={`bg-white rounded-2xl border shadow-sm transition-all hover:shadow-md ${
                      req.isUrgent ? "border-red-100 ring-4 ring-red-50" : "border-slate-100"
                    }`}
                  >
                    <div className="p-5">
                      <div className="flex items-start gap-4 mb-4">
                        <div className={`w-14 h-14 rounded-2xl flex flex-col items-center justify-center shrink-0 font-black ${req.isUrgent ? "bg-red-600 text-white" : "bg-slate-100 text-slate-700"}`}>
                          <span className="text-[10px] uppercase opacity-70">Type</span>
                          <span className="text-xl">{req.bloodType}</span>
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 flex-wrap mb-1">
                            {req.isUrgent && (
                              <span className="bg-red-100 text-red-600 text-[10px] font-black px-2 py-0.5 rounded uppercase animate-pulse">Urgent</span>
                            )}
                            <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${req.status === "Pending" ? "bg-yellow-50 text-yellow-700" : "bg-blue-50 text-blue-700"}`}>
                              {req.status}
                            </span>
                          </div>
                          <div className="flex items-center gap-1.5">
                            {fromHospital
                              ? <RiHospitalLine size={13} className="text-blue-500 flex-shrink-0" />
                              : <RiUserLine size={13} className="text-slate-400 flex-shrink-0" />}
                            <span className="font-black text-slate-800 text-sm truncate">
                              {fromHospital ? req.hospitalId?.name : req.userId ? `${req.userId.firstName} ${req.userId.lastName?.[0]}.` : "Anonymous"}
                            </span>
                            <span className="text-[10px] text-slate-400">{fromHospital ? "(Hospital)" : "(Patient)"}</span>
                          </div>
                          {req.patientName && (
                            <p className="text-xs text-slate-500 mt-0.5">Patient: <strong>{req.patientName}</strong></p>
                          )}
                        </div>
                      </div>

                      <div className="space-y-1.5 text-xs text-slate-500 mb-3">
                        {req.location?.address && (
                          <div className="flex items-center gap-1.5">
                            <RiMapPinLine size={13} className="text-primary flex-shrink-0" />
                            <span className="truncate">{req.location.address} {req.distanceKm !== undefined ? `— ${req.distanceKm.toFixed(1)} km away` : ''}</span>
                          </div>
                        )}
                        {req.receivedDate && (
                          <div className="flex items-center gap-1.5">
                            <RiCalendarLine size={13} className="flex-shrink-0" />
                            <span>Needed by: <strong className="text-slate-700">{new Date(req.receivedDate).toLocaleDateString()}</strong></span>
                          </div>
                        )}
                        <div className="flex items-center gap-1.5">
                          <RiTimeLine size={13} className="flex-shrink-0" />
                          <span>Posted {new Date(req.createdAt).toLocaleDateString()}</span>
                        </div>
                      </div>

                      {req.notes && (
                        <div className="bg-slate-50 rounded-lg p-2.5 flex items-start gap-1.5 mb-3">
                          <RiStickyNoteLine size={12} className="text-slate-400 flex-shrink-0 mt-0.5" />
                          <p className="text-xs text-slate-600">{req.notes}</p>
                        </div>
                      )}

                      {isLoggedIn && (
                        <div className="flex flex-wrap gap-2 mt-2">
                          {(fromHospital ? req.hospitalId?.email : req.userId?.email) && (
                            <div className="flex items-center gap-1 bg-slate-50 px-2 py-1 rounded-lg text-[10px] text-slate-600 border border-slate-100 max-w-full">
                              <RiMailLine size={11} className="text-primary flex-shrink-0" />
                              <span className="truncate">{fromHospital ? req.hospitalId.email : req.userId.email}</span>
                            </div>
                          )}
                          {(fromHospital ? req.hospitalId?.phone : req.userId?.phone) && (
                            <div className="flex items-center gap-1 bg-slate-50 px-2 py-1 rounded-lg text-[10px] text-slate-600 border border-slate-100 max-w-full">
                              <RiPhoneLine size={11} className="text-primary flex-shrink-0" />
                              <span className="truncate">{fromHospital ? req.hospitalId.phone : req.userId.phone}</span>
                            </div>
                          )}
                        </div>
                      )}
                    </div>

                    {/* Action footer */}
                    <div className="border-t border-slate-100 px-5 py-3 flex flex-col sm:flex-row items-stretch sm:items-center gap-3 sm:gap-2">
                      {/* User incompatibility/ineligibility hints */}
                      {isLoggedIn && !isHospital && !isCompatible && user?.bloodType && (
                        <p className="text-[10px] text-orange-600 font-bold bg-orange-50 px-2 py-1.5 sm:py-0.5 rounded italic text-center sm:text-left">
                          Incompatible with your {user.bloodType}
                        </p>
                      )}
                      {isLoggedIn && !isHospital && !isEligible && user?.bloodEligible === false && (
                        <p className="text-[10px] text-red-600 font-black bg-red-50 px-2 py-1.5 sm:py-0.5 rounded text-center sm:text-left">
                          Rest Period Active
                        </p>
                      )}

                      {/* Hospital action */}
                      {isHospital && req.status === "Pending" && (
                        <button
                          onClick={() => handleManage(req)}
                          className="sm:ml-auto w-full sm:w-auto justify-center flex items-center gap-2 bg-[#0060a8] hover:bg-[#004e8c] text-white text-xs font-black px-6 py-2.5 rounded-xl transition-all hover:scale-105 active:scale-95 shadow-sm"
                        >
                          Manage Request <RiArrowRightLine size={14} />
                        </button>
                      )}
                      {isHospital && req.status !== "Pending" && (
                        <span className="sm:ml-auto text-xs text-slate-400 font-semibold text-center sm:text-right">
                          {req.status === "Matched" ? "✓ Donor matched" : req.status}
                        </span>
                      )}

                      {/* User/Guest action */}
                      {!isHospital && (
                        <button
                          onClick={() => handleDonate(req)}
                          disabled={isLoggedIn && !canAccept}
                          className={`sm:ml-auto w-full sm:w-auto justify-center px-6 py-2.5 rounded-xl font-black text-sm transition-all flex items-center gap-2 ${
                            !isLoggedIn
                              ? "bg-primary text-white hover:bg-red-700 hover:scale-105 active:scale-95"
                              : canAccept
                              ? "bg-primary text-white hover:bg-red-700 hover:scale-105 active:scale-95"
                              : "bg-slate-100 text-slate-400 cursor-not-allowed opacity-60"
                          }`}
                        >
                          {!isLoggedIn ? "Donate" : canAccept ? "I Can Donate" : "Cannot Accept"}
                          {(!isLoggedIn || canAccept) && <RiArrowRightLine size={16} />}
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* User Donate modal */}
      {donateTarget && (
        <BloodFinderDonateModal
          request={donateTarget}
          onClose={() => setDonateTarget(null)}
          onSuccess={() => setDonateTarget(null)}
        />
      )}

      {/* Hospital Fulfill modal */}
      {manageTarget && (
        <BloodFinderFulfillModal
          request={manageTarget}
          inventory={rawInventory}
          onClose={() => setManageTarget(null)}
          onSuccess={() => {
            setManageTarget(null);
            qc.invalidateQueries({ queryKey: ["blood-board"] });
          }}
        />
      )}

      {/* Eligibility table */}
      <section className="py-12 px-4 sm:px-6 bg-white">
        <div className="max-w-3xl mx-auto">
          <h2 className="mobile-title mb-2">Donation Eligibility Requirements</h2>
          <p className="text-gray-500 mb-8 text-sm">
            MedBridge automatically checks these when you submit your medical record.
          </p>
          <div className="table-scroll rounded-2xl border border-gray-100 shadow-sm overflow-x-auto">
            <table className="table-compact text-sm">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-100">
                  <th className="table-cell-nowrap text-left text-xs font-black text-gray-400 uppercase tracking-wider">Requirement</th>
                  <th className="table-cell-nowrap text-left text-xs font-black text-red-500 uppercase tracking-wider">Blood</th>
                  <th className="table-cell-nowrap text-left text-xs font-black text-violet-500 uppercase tracking-wider">Plasma</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {ELIGIBILITY_RULES.map(({ label, blood, plasma }) => (
                  <tr key={label} className="hover:bg-gray-50 transition">
                    <td className="table-cell-nowrap font-bold text-gray-700">{label}</td>
                    <td className="table-cell-nowrap text-gray-500 font-medium">{blood}</td>
                    <td className="table-cell-nowrap text-gray-500 font-medium">{plasma}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-14 px-4 sm:px-6">
        <div className="max-w-xl mx-auto text-center">
          <h2 className="text-2xl font-black text-gray-900 mb-3">Ready to Check Your Eligibility?</h2>
          <p className="text-gray-500 mb-8">
            Register and complete your medical record — MedBridge calculates everything automatically.
          </p>
          <Link to="/register" className="inline-flex items-center gap-2 bg-red-600 text-white font-black px-8 py-3 rounded-xl hover:bg-red-700 transition shadow-sm">
            Get Started <RiArrowRightLine size={16} />
          </Link>
        </div>
      </section>
    </div>
  );
}
