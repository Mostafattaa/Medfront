import { useParams, useNavigate } from "react-router-dom";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { getRequestById, reviewRequest, getInventory } from "../../api/hospital.api";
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
} from "react-icons/ri";
import { useState } from "react";
import toast from "react-hot-toast";

const RequestDetailPage = () => {
  const { type, id } = useParams();
  const navigate = useNavigate();
  const qc = useQueryClient();
  const [confirm, setConfirm] = useState(null);

  const { data, isLoading } = useQuery({
    queryKey: ["request-detail", type, id],
    queryFn: () => getRequestById(type, id),
    refetchInterval: 15000,
    refetchIntervalInBackground: false,
  });
  const request = data?.data;

  // Fetch inventory for receive requests
  const { data: inventoryData } = useQuery({
    queryKey: ["hospital-inventory"],
    queryFn: getInventory,
    enabled: type === "receive",
  });
  const inventory = inventoryData?.data || [];

  const reviewMut = useMutation({
    mutationFn: ({ decision }) => reviewRequest(type, id, { status: decision }),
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

  if (isLoading) return <LoadingSpinner fullPage />;
  if (!request)
    return (
      <p className="text-center text-slate-400 py-16">Request not found</p>
    );

  const isPending = request.status === "Pending";
  const requester = request.userId;
  const isUrgent = request.isUrgent;

  // Check inventory availability for receive requests
  const inventoryItem = type === "receive" 
    ? inventory.find(item => item.bloodType === request.bloodType)
    : null;
  const hasInventory = inventoryItem && inventoryItem.availableBags > 0;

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

            {/* Inventory status for receive requests */}
            {type === "receive" && isPending && (
              <div className={`rounded-lg p-3 flex items-center gap-3 ${hasInventory ? "bg-green-50 border border-green-200" : "bg-amber-50 border border-amber-200"}`}>
                <div className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 ${hasInventory ? "bg-green-100" : "bg-amber-100"}`}>
                  <RiDropLine size={16} className={hasInventory ? "text-green-600" : "text-amber-600"} />
                </div>
                <div className="flex-1">
                  <p className={`text-xs font-bold ${hasInventory ? "text-green-700" : "text-amber-700"}`}>
                    {hasInventory ? "Inventory Available" : "No Inventory"}
                  </p>
                  <p className={`text-xs ${hasInventory ? "text-green-600" : "text-amber-600"}`}>
                    {inventoryItem 
                      ? `${inventoryItem.availableBags} bag(s) of ${request.bloodType} in stock`
                      : `${request.bloodType} not in inventory`
                    }
                  </p>
                </div>
              </div>
            )}

            {/* Warning when no inventory */}
            {type === "receive" && isPending && !hasInventory && (
              <div className="bg-amber-50 border border-amber-200 rounded-lg p-3">
                <p className="text-xs text-amber-700 font-semibold">
                  ⚠️ Cannot approve without inventory. Consider:
                </p>
                <ul className="text-xs text-amber-600 mt-1 ml-4 list-disc space-y-0.5">
                  <li>Update inventory if blood is available</li>
                  <li>Send emergency alert to find donors</li>
                  <li>Match with eligible donors nearby</li>
                </ul>
              </div>
            )}

            {/* Actions — only shown when Pending */}
            {isPending && (
              <div className="flex gap-3 pt-2">
                <button
                  onClick={() => setConfirm("Approved")}
                  disabled={type === "receive" && !hasInventory}
                  className={`flex-1 flex items-center justify-center gap-2 font-bold py-3 rounded-xl transition text-sm ${
                    type === "receive" && !hasInventory
                      ? "bg-slate-200 text-slate-400 cursor-not-allowed"
                      : "bg-green-600 text-white hover:bg-green-700"
                  }`}
                  title={type === "receive" && !hasInventory ? "Cannot approve: blood type not in inventory" : ""}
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
