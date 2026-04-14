import { useParams, useNavigate } from "react-router-dom";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { getRequestById, reviewRequest } from "../../api/hospital.api";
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
  RiPhoneLine,
  RiMailLine,
  RiTimeLine,
  RiInformationLine,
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

  return (
    <div className="max-w-3xl mx-auto space-y-6">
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

      <div className="grid md:grid-cols-2 gap-6">
        {/* Request info */}
        <div className="space-y-4">
          <div className="bg-white rounded-xl p-6 shadow-sm border border-slate-100 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-black text-slate-800">Request Details</h2>
              <StatusBadge status={request.status} />
            </div>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs text-slate-400 font-semibold uppercase">
                  Blood Type
                </span>
                <BloodTypeBadge type={request.bloodType} />
              </div>
              <div className="flex items-center justify-between">
                <span className="text-xs text-slate-400 font-semibold uppercase">
                  Date
                </span>
                <span className="text-sm font-semibold text-slate-700">
                  {new Date(
                    request.date || request.receivedDate,
                  ).toLocaleDateString()}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-xs text-slate-400 font-semibold uppercase">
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
              {request.blockchainTxHash && (
                <div>
                  <span className="text-xs text-slate-400 font-semibold uppercase block mb-1">
                    Blockchain Hash
                  </span>
                  <span className="text-xs font-mono text-slate-500 flex items-center gap-1">
                    <RiLinksLine size={12} />{" "}
                    {request.blockchainTxHash.slice(0, 30)}...
                  </span>
                </div>
              )}
            </div>

            {/* Actions — only shown when Pending */}
            {isPending && (
              <div className="flex gap-3 pt-2">
                <button
                  onClick={() => setConfirm("Approved")}
                  className="flex-1 flex items-center justify-center gap-2 bg-green-600 text-white font-bold py-2.5 rounded-xl hover:bg-green-700 transition text-sm"
                >
                  <RiCheckLine size={16} /> Approve
                </button>
                <button
                  onClick={() => setConfirm("Rejected")}
                  className="flex-1 flex items-center justify-center gap-2 bg-red-50 text-red-600 font-bold py-2.5 rounded-xl hover:bg-red-100 transition text-sm border border-red-200"
                >
                  <RiCloseLine size={16} /> Reject
                </button>
              </div>
            )}
          </div>

          {/* Requester details */}
          {requester && (
            <div className="bg-white rounded-xl p-5 shadow-sm border border-slate-100 space-y-3">
              <h3 className="font-black text-slate-800 flex items-center gap-2">
                <RiUserLine size={16} className="text-primary" /> Requester Info
              </h3>
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-sm text-slate-700">
                  <RiUserLine
                    size={14}
                    className="text-slate-400 flex-shrink-0"
                  />
                  <span className="font-semibold">
                    {requester.firstName} {requester.lastName}
                  </span>
                </div>
                {requester.email && (
                  <div className="flex items-center gap-2 text-sm text-slate-600">
                    <RiMailLine
                      size={14}
                      className="text-slate-400 flex-shrink-0"
                    />
                    <span>{requester.email}</span>
                  </div>
                )}
                {requester.phone && (
                  <div className="flex items-center gap-2 text-sm text-slate-600">
                    <RiPhoneLine
                      size={14}
                      className="text-slate-400 flex-shrink-0"
                    />
                    <span>{requester.phone}</span>
                  </div>
                )}
                {requester.age && (
                  <div className="flex items-center gap-2 text-sm text-slate-600">
                    <RiTimeLine
                      size={14}
                      className="text-slate-400 flex-shrink-0"
                    />
                    <span>Age: {requester.age}</span>
                  </div>
                )}
                {requester.gender && (
                  <div className="flex items-center gap-2 text-sm text-slate-600">
                    <RiUserLine
                      size={14}
                      className="text-slate-400 flex-shrink-0"
                    />
                    <span>{requester.gender}</span>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Map */}
        <div className="space-y-4">
          {request.location?.coordinates && (
            <div className="bg-white rounded-xl p-4 shadow-sm border border-slate-100">
              <h3 className="font-bold text-slate-700 text-sm mb-3">
                Location
              </h3>
              <MapDisplay
                coordinates={request.location.coordinates}
                address={request.location.address}
                height="220px"
              />
              {request.location.address && (
                <p className="text-xs text-slate-400 mt-2">
                  {request.location.address}
                </p>
              )}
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
