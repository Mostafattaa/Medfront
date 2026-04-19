import { useParams, useNavigate } from "react-router-dom";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { 
  getRequestById, 
  reviewRequest, 
  getFulfillmentOptions,
  getEligibleRequestsForDonor,
  assignDonorToRequest,
  getMatchedDonors,
} from "../../api/hospital.api";
import LoadingSpinner from "../../components/shared/LoadingSpinner.jsx";
import BloodTypeBadge from "../../components/shared/BloodTypeBadge.jsx";
import StatusBadge from "../../components/shared/StatusBadge.jsx";
import MapDisplay from "../../components/shared/MapDisplay.jsx";
import ConfirmDialog from "../../components/shared/ConfirmDialog.jsx";
import {
  RiArrowLeftLine,
  RiCheckLine,
  RiCloseLine,
  RiLinksLine,
  RiAlertLine,
  RiUserLine,
  RiInformationLine,
  RiDropLine,
  RiCheckboxCircleLine,
  RiTeamLine,
  RiAlarmWarningLine,
  RiMapPinLine,
  RiTimeLine,
  RiCalendarLine,
  RiCloseLine as RiCloseIcon,
} from "react-icons/ri";
import { useState } from "react";
import toast from "react-hot-toast";

const RequestDetailPage = () => {
  const { type, id } = useParams();
  const navigate = useNavigate();
  const qc = useQueryClient();
  const [confirm, setConfirm] = useState(null);
  const [showDonorModal, setShowDonorModal] = useState(false);
  const [selectedDonor, setSelectedDonor] = useState(null);
  const [showAppointmentModal, setShowAppointmentModal] = useState(false);
  const [appointmentDate, setAppointmentDate] = useState("");

  const { data, isLoading } = useQuery({
    queryKey: ["request-detail", type, id],
    queryFn: () => getRequestById(type, id),
    refetchInterval: 15000,
    refetchIntervalInBackground: false,
  });
  const request = data?.data;

  // Fetch fulfillment options for receive requests
  const { data: optionsData } = useQuery({
    queryKey: ["fulfillment-options", id],
    queryFn: () => getFulfillmentOptions(id),
    enabled: type === "receive" && request?.status === "Pending",
  });
  const options = optionsData?.data?.options || {};

  // Fetch matched donors when modal opens
  const { data: donorsData, isLoading: donorsLoading } = useQuery({
    queryKey: ["matched-donors-for-request", request?.bloodType],
    queryFn: () => getMatchedDonors({ bloodType: request?.bloodType }),
    enabled: showDonorModal && !!request?.bloodType,
  });
  const donors = donorsData?.data?.donors || [];

  const reviewMut = useMutation({
    mutationFn: ({ decision, fulfillmentMethod, alertRadius }) => 
      reviewRequest(type, id, { status: decision, fulfillmentMethod, alertRadius }),
    onSuccess: () => {
      qc.invalidateQueries(["hospital-requests"]);
      qc.invalidateQueries(["request-detail", type, id]);
      toast.success("Request reviewed");
    },
    onError: (e) => {
      toast.error(e.response?.data?.message || "Review failed");
      qc.invalidateQueries(["request-detail", type, id]);
    },
  });

  const assignDonorMut = useMutation({
    mutationFn: ({ donorId, requestId, appointmentDate }) =>
      assignDonorToRequest({ donorId, requestId, appointmentDate }),
    onSuccess: () => {
      qc.invalidateQueries(["hospital-requests"]);
      qc.invalidateQueries(["request-detail", type, id]);
      toast.success("Donor assigned and appointments scheduled");
      setShowDonorModal(false);
      setShowAppointmentModal(false);
      setSelectedDonor(null);
    },
    onError: (e) => {
      toast.error(e.response?.data?.message || "Assignment failed");
    },
  });

  const handleApproveWithInventory = () => {
    reviewMut.mutate({ decision: "Approved", fulfillmentMethod: "inventory" });
  };

  const handleApproveWithDonor = () => {
    setShowDonorModal(true);
  };

  const handleApproveWithAlert = () => {
    reviewMut.mutate({ decision: "Approved", fulfillmentMethod: "alert", alertRadius: 20 });
  };

  const handleDonorSelect = (donor) => {
    setSelectedDonor(donor);
    setShowAppointmentModal(true);
  };

  const handleScheduleAppointment = () => {
    if (!appointmentDate) {
      toast.error("Please select appointment date and time");
      return;
    }
    assignDonorMut.mutate({
      donorId: selectedDonor._id,
      requestId: id,
      appointmentDate,
    });
  };

  if (isLoading) return <LoadingSpinner fullPage />;
  if (!request)
    return (
      <p className="text-center text-slate-400 py-16">Request not found</p>
    );

  const isPending = request.status === "Pending";
  const requester = request.userId;
  const isUrgent = request.isUrgent;

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <button
        onClick={() => navigate("/hospital/requests")}
        className="flex items-center gap-2 text-slate-500 hover:text-slate-700 text-sm font-semibold"
      >
        <RiArrowLeftLine size={16} /> Back to Requests
      </button>

      {/* Urgent banner */}
      {isUrgent && (
        <div className="bg-red-600 text-white rounded-xl p-4 flex items-center gap-3">
          <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center flex-shrink-0">
            <RiAlertLine size={20} className="text-white" />
          </div>
          <div>
            <p className="font-black text-base">Emergency Request</p>
            <p className="text-red-100 text-sm">
              This is an urgent request — nearby donors and hospitals have been
              notified.
            </p>
          </div>
        </div>
      )}

      {/* Already processed banner */}
      {!isPending && (
        <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 flex items-center gap-3">
          <RiInformationLine
            size={18}
            className="text-slate-500 flex-shrink-0"
          />
          <div>
            <p className="font-bold text-sm text-slate-700">
              This request has already been processed — status:{" "}
              <span className="font-black">{request.status}</span>
            </p>
            <p className="text-xs text-slate-400 mt-0.5">
              No further review action is available.
            </p>
          </div>
        </div>
      )}

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Left Column - Request Details */}
        <div className="lg:col-span-2 space-y-6">
          {/* Request Info Card */}
          <div className="bg-white rounded-xl p-6 shadow-sm border border-slate-100 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-black text-slate-800 text-lg">Request Details</h2>
              <StatusBadge status={request.status} />
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div>
                <span className="text-xs text-slate-400 font-semibold uppercase block mb-1">
                  Blood Type
                </span>
                <BloodTypeBadge type={request.bloodType} />
              </div>
              <div>
                <span className="text-xs text-slate-400 font-semibold uppercase block mb-1">
                  Date
                </span>
                <span className="text-sm font-semibold text-slate-700">
                  {new Date(
                    request.date || request.receivedDate,
                  ).toLocaleDateString()}
                </span>
              </div>
              <div>
                <span className="text-xs text-slate-400 font-semibold uppercase block mb-1">
                  Priority
                </span>
                <span
                  className={`text-sm font-bold flex items-center gap-1 ${isUrgent ? "text-red-600" : "text-slate-400"}`}
                >
                  {isUrgent ? (
                    <>
                      <RiAlertLine size={13} /> Urgent
                    </>
                  ) : (
                    "Normal"
                  )}
                </span>
              </div>
              <div>
                <span className="text-xs text-slate-400 font-semibold uppercase block mb-1">
                  Request Type
                </span>
                <span className="text-sm font-semibold text-slate-700 capitalize">
                  {type}
                </span>
              </div>
            </div>

            {request.blockchainTxHash && (
              <div className="pt-2 border-t border-slate-100">
                <span className="text-xs text-slate-400 font-semibold uppercase block mb-1">
                  Blockchain Hash
                </span>
                <span className="text-xs font-mono text-slate-500 flex items-center gap-1 break-all">
                  <RiLinksLine size={12} className="flex-shrink-0" />{" "}
                  {request.blockchainTxHash}
                </span>
              </div>
            )}

            {/* Smart Approval Options for Receive Requests */}
            {isPending && type === "receive" && (
              <div className="pt-4 border-t border-slate-100 space-y-3">
                <h3 className="font-bold text-slate-700 text-sm">Choose Fulfillment Method:</h3>
                
                {/* Option 1: Approve with Inventory */}
                {options.inventory?.available && (
                  <button
                    onClick={handleApproveWithInventory}
                    className={`w-full p-4 rounded-xl border-2 text-left transition ${
                      options.inventory.recommended 
                        ? "border-green-500 bg-green-50 hover:bg-green-100" 
                        : "border-slate-200 hover:border-green-300 hover:bg-slate-50"
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <div className="text-2xl flex-shrink-0">
                        <RiCheckboxCircleLine className="text-green-600" size={24} />
                      </div>
                      <div className="flex-1">
                        <p className="font-bold text-slate-800 flex items-center gap-2">
                          Approve with Inventory
                        </p>
                        <p className="text-sm text-slate-600 mt-1 flex items-center gap-1">
                          <RiDropLine size={14} /> {options.inventory.bags} bags available
                        </p>
                        <p className="text-sm text-slate-600 flex items-center gap-1">
                          <RiTimeLine size={14} /> Instant fulfillment
                        </p>
                        {options.inventory.recommended && (
                          <p className="text-xs text-green-600 font-bold mt-1 flex items-center gap-1">
                            <RiCheckLine size={12} /> Recommended for urgent requests
                          </p>
                        )}
                      </div>
                    </div>
                  </button>
                )}
                
                {/* Option 2: Approve with Donor */}
                {options.donor?.available && (
                  <button
                    onClick={handleApproveWithDonor}
                    className={`w-full p-4 rounded-xl border-2 text-left transition ${
                      options.donor.recommended 
                        ? "border-blue-500 bg-blue-50 hover:bg-blue-100" 
                        : "border-slate-200 hover:border-blue-300 hover:bg-slate-50"
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <div className="text-2xl flex-shrink-0">
                        <RiTeamLine className="text-blue-600" size={24} />
                      </div>
                      <div className="flex-1">
                        <p className="font-bold text-slate-800">Approve with Donor Assignment</p>
                        <p className="text-sm text-slate-600 mt-1 flex items-center gap-1">
                          <RiCheckLine size={14} /> {options.donor.count} eligible donors found
                        </p>
                        <p className="text-sm text-slate-600 flex items-center gap-1">
                          <RiMapPinLine size={14} /> {options.donor.nearby} within 15km
                        </p>
                        <p className="text-sm text-slate-600 flex items-center gap-1">
                          <RiTimeLine size={14} /> Estimated 2-3 days
                        </p>
                      </div>
                    </div>
                  </button>
                )}
                
                {/* Option 3: Approve with Alert */}
                <button
                  onClick={handleApproveWithAlert}
                  className={`w-full p-4 rounded-xl border-2 text-left transition ${
                    options.alert?.recommended 
                      ? "border-amber-500 bg-amber-50 hover:bg-amber-100" 
                      : "border-slate-200 hover:border-amber-300 hover:bg-slate-50"
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <div className="text-2xl flex-shrink-0">
                      <RiAlarmWarningLine className="text-amber-600" size={24} />
                    </div>
                    <div className="flex-1">
                      <p className="font-bold text-slate-800">Approve & Send Emergency Alert</p>
                      {!options.inventory?.available && (
                        <p className="text-sm text-amber-600 mt-1 flex items-center gap-1">
                          <RiAlertLine size={14} /> No inventory available
                        </p>
                      )}
                      {!options.donor?.available && (
                        <p className="text-sm text-amber-600 flex items-center gap-1">
                          <RiAlertLine size={14} /> No eligible donors nearby
                        </p>
                      )}
                      <p className="text-sm text-slate-600 flex items-center gap-1">
                        <RiAlarmWarningLine size={14} /> Will notify ~{options.alert?.potentialCount || 50} donors in 20km
                      </p>
                      <p className="text-sm text-slate-600 flex items-center gap-1">
                        <RiTimeLine size={14} /> Estimated 3-5 days
                      </p>
                    </div>
                  </div>
                </button>
                
                {/* Reject Option */}
                <button
                  onClick={() => setConfirm("Rejected")}
                  className="w-full p-3 rounded-xl border-2 border-red-200 bg-red-50 text-red-600 font-bold hover:bg-red-100 transition text-sm flex items-center justify-center gap-2"
                >
                  <RiCloseLine size={16} /> Reject Request
                </button>
              </div>
            )}

            {/* Standard Actions for Donation Requests */}
            {isPending && type === "donation" && (
              <div className="flex gap-3 pt-2">
                <button
                  onClick={() => setConfirm("Approved")}
                  className="flex-1 flex items-center justify-center gap-2 bg-green-600 text-white font-bold py-3 rounded-xl hover:bg-green-700 transition text-sm"
                >
                  <RiCheckLine size={16} /> Approve
                </button>
                <button
                  onClick={() => setConfirm("Rejected")}
                  className="flex-1 flex items-center justify-center gap-2 bg-red-50 text-red-600 font-bold py-3 rounded-xl hover:bg-red-100 transition text-sm border border-red-200"
                >
                  <RiCloseLine size={16} /> Reject
                </button>
              </div>
            )}
          </div>

          {/* Map */}
          {request.location?.coordinates && (
            <div className="bg-white rounded-xl p-5 shadow-sm border border-slate-100">
              <h3 className="font-bold text-slate-700 text-sm mb-3 flex items-center gap-2">
                <RiInformationLine size={16} className="text-primary" /> Location
              </h3>
              <MapDisplay
                coordinates={request.location.coordinates}
                address={request.location.address}
                height="280px"
              />
              {request.location.address && (
                <p className="text-xs text-slate-500 mt-3 flex items-start gap-2">
                  <RiInformationLine size={14} className="flex-shrink-0 mt-0.5" />
                  {request.location.address}
                </p>
              )}
            </div>
          )}
        </div>

        {/* Right Column - Requester Info */}
        <div className="space-y-6">
          {requester && (
            <div className="bg-white rounded-xl p-5 shadow-sm border border-slate-100 space-y-4">
              <h3 className="font-black text-slate-800 flex items-center gap-2 text-base">
                <RiUserLine size={18} className="text-primary" /> Requester Info
              </h3>
              <div className="space-y-3">
                <div className="bg-slate-50 rounded-lg p-3">
                  <span className="text-xs text-slate-400 font-semibold uppercase block mb-1">
                    Full Name
                  </span>
                  <span className="text-sm font-bold text-slate-700">
                    {requester.firstName} {requester.lastName}
                  </span>
                </div>
                
                {requester.email && (
                  <div className="bg-slate-50 rounded-lg p-3">
                    <span className="text-xs text-slate-400 font-semibold uppercase block mb-1">
                      Email
                    </span>
                    <a 
                      href={`mailto:${requester.email}`}
                      className="text-sm font-semibold text-primary hover:underline break-all"
                    >
                      {requester.email}
                    </a>
                  </div>
                )}
                
                {requester.phone && (
                  <div className="bg-slate-50 rounded-lg p-3">
                    <span className="text-xs text-slate-400 font-semibold uppercase block mb-1">
                      Phone Number
                    </span>
                    <a 
                      href={`tel:${requester.phone}`}
                      className="text-sm font-bold text-primary hover:underline"
                    >
                      {requester.phone}
                    </a>
                  </div>
                )}
                
                <div className="grid grid-cols-2 gap-3">
                  {requester.age && (
                    <div className="bg-slate-50 rounded-lg p-3">
                      <span className="text-xs text-slate-400 font-semibold uppercase block mb-1">
                        Age
                      </span>
                      <span className="text-sm font-semibold text-slate-700">
                        {requester.age} years
                      </span>
                    </div>
                  )}
                  
                  {requester.gender && (
                    <div className="bg-slate-50 rounded-lg p-3">
                      <span className="text-xs text-slate-400 font-semibold uppercase block mb-1">
                        Gender
                      </span>
                      <span className="text-sm font-semibold text-slate-700">
                        {requester.gender}
                      </span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Donor Selection Modal */}
      {showDonorModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl max-w-3xl w-full max-h-[80vh] overflow-y-auto">
            <div className="p-6 border-b border-slate-200 flex items-center justify-between sticky top-0 bg-white">
              <h3 className="font-black text-lg text-slate-800">Select Donor</h3>
              <button
                onClick={() => setShowDonorModal(false)}
                className="text-slate-400 hover:text-slate-600"
              >
                <RiCloseIcon size={24} />
              </button>
            </div>
            <div className="p-6">
              {donorsLoading ? (
                <LoadingSpinner />
              ) : donors.length === 0 ? (
                <p className="text-center text-slate-400 py-8">No eligible donors found</p>
              ) : (
                <div className="space-y-3">
                  {donors.map((donor) => (
                    <div
                      key={donor._id}
                      className="border border-slate-200 rounded-lg p-4 hover:border-primary transition cursor-pointer"
                      onClick={() => handleDonorSelect(donor)}
                    >
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="font-bold text-slate-800">
                            {donor.firstName} {donor.lastName}
                          </p>
                          <p className="text-sm text-slate-500">{donor.email}</p>
                          {donor.phone && (
                            <p className="text-sm text-slate-500">{donor.phone}</p>
                          )}
                        </div>
                        <BloodTypeBadge type={donor.bloodType} />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Appointment Scheduling Modal */}
      {showAppointmentModal && selectedDonor && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl max-w-md w-full">
            <div className="p-6 border-b border-slate-200">
              <h3 className="font-black text-lg text-slate-800">Schedule Appointment</h3>
              <p className="text-sm text-slate-500 mt-1">
                For {selectedDonor.firstName} {selectedDonor.lastName}
              </p>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">
                  Appointment Date & Time
                </label>
                <input
                  type="datetime-local"
                  value={appointmentDate}
                  onChange={(e) => setAppointmentDate(e.target.value)}
                  className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>
              <div className="flex gap-3">
                <button
                  onClick={handleScheduleAppointment}
                  disabled={assignDonorMut.isPending}
                  className="flex-1 bg-primary text-white font-bold py-3 rounded-lg hover:bg-primary/90 transition disabled:opacity-50"
                >
                  {assignDonorMut.isPending ? "Scheduling..." : "Confirm"}
                </button>
                <button
                  onClick={() => {
                    setShowAppointmentModal(false);
                    setSelectedDonor(null);
                    setAppointmentDate("");
                  }}
                  className="flex-1 bg-slate-100 text-slate-700 font-bold py-3 rounded-lg hover:bg-slate-200 transition"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={!!confirm}
        message={`Are you sure you want to ${confirm === "Approved" ? "approve" : "reject"} this request?`}
        onConfirm={() => {
          reviewMut.mutate({ decision: confirm });
          setConfirm(null);
        }}
        onCancel={() => setConfirm(null)}
        confirmLabel={confirm === "Approved" ? "Approve" : "Reject"}
        danger={confirm === "Rejected"}
      />
    </div>
  );
};

export default RequestDetailPage;
