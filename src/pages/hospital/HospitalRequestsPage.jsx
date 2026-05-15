import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { getRequests, reviewRequest } from "../../api/hospital.api";
import LoadingSpinner from "../../components/shared/LoadingSpinner.jsx";
import BloodTypeBadge from "../../components/shared/BloodTypeBadge.jsx";
import StatusBadge from "../../components/shared/StatusBadge.jsx";
import DonationTypeBadge from "../../components/shared/DonationTypeBadge.jsx";
import EmptyState from "../../components/shared/EmptyState.jsx";
import ConfirmDialog from "../../components/shared/ConfirmDialog.jsx";
import toast from "react-hot-toast";
import {
  RiFileList3Line,
  RiAlertLine,
  RiArrowRightLine,
  RiCalendarCheckLine,
  RiLinksLine,
  RiRefreshLine,
  RiUserLine,
  RiDropLine,
  RiTimeLine,
  RiCheckboxCircleLine,
} from "react-icons/ri";
import { formatDate, formatTime } from "../../utils/dateUtils";

const STATUSES = ["All", "Pending", "Matched", "Approved", "Completed", "Rejected", "Cancelled"];

const STATUS_CONFIG = {
  All: { icon: RiFileList3Line, color: "text-slate-600", bg: "bg-slate-50", border: "border-slate-200" },
  Pending: { icon: RiTimeLine, color: "text-yellow-600", bg: "bg-yellow-50", border: "border-yellow-200" },
  Matched: { icon: RiLinksLine, color: "text-blue-600", bg: "bg-blue-50", border: "border-blue-200" },
  Approved: { icon: RiCheckboxCircleLine, color: "text-green-600", bg: "bg-green-50", border: "border-green-200" },
  Completed: { icon: RiCalendarCheckLine, color: "text-emerald-600", bg: "bg-emerald-50", border: "border-emerald-200" },
  Rejected: { icon: RiAlertLine, color: "text-red-600", bg: "bg-red-50", border: "border-red-200" },
  Cancelled: { icon: RiRefreshLine, color: "text-gray-400", bg: "bg-gray-50", border: "border-gray-200" },
};

const HospitalRequestsPage = () => {
  const [tab, setTab] = useState("all");
  const [statusFilter, setStatusFilter] = useState("All");

  const { data, isLoading, dataUpdatedAt, refetch } = useQuery({
    queryKey: ["hospital-requests", tab],
    queryFn: () => getRequests(tab === "all" ? "" : tab),
    refetchInterval: 15000,
  });

  const [confirmAction, setConfirmAction] = useState(null);

  const { mutate: handleReview, isLoading: isReviewing } = useMutation({
    mutationFn: ({ id, status }) => reviewRequest("donation", id, { status }),
    onSuccess: () => {
      toast.success("Donation approved and appointment scheduled!");
      refetch();
      setConfirmAction(null);
    },
    onError: (err) => {
      toast.error(err.response?.data?.message || "Action failed");
    },
  });

  const allDonations = data?.data?.donation || [];
  const allReceives = data?.data?.receive || [];
  
  const all = tab === "all" 
    ? [...allDonations, ...allReceives].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    : (tab === "donation" ? allDonations : allReceives);

  const requests =
    statusFilter === "All" ? all : all.filter((r) => r.status === statusFilter);

  const urgentCount = all.filter((r) => r.isUrgent && r.status === "Pending").length;
  const lastUpdated = dataUpdatedAt ? new Date(dataUpdatedAt).toLocaleTimeString() : null;


  return (
    <div className="space-y-5 animate-fadeIn">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="mobile-title">Requests</h1>
          {lastUpdated && (
            <p className="text-xs text-slate-400 mt-0.5 flex items-center gap-1">
              <RiRefreshLine size={11} /> Auto-refreshing · {lastUpdated}
            </p>
          )}
        </div>
        {urgentCount > 0 && (
          <div className="flex items-center gap-2 bg-red-50 border border-red-200 rounded-xl px-4 py-2 shadow-sm animate-pulse-subtle">
            <RiAlertLine size={16} className="text-red-600" />
            <span className="text-xs font-black text-red-700 uppercase tracking-wider">
              {urgentCount} URGENT PENDING
            </span>
          </div>
        )}
      </div>

      {/* Stats bar */}
      {!isLoading && (
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
          {["Pending", "Approved", "Matched", "Completed", "Cancelled"].map((s) => {
            const count = all.filter((r) => r.status === s).length;
            const config = STATUS_CONFIG[s];
            const Icon = config.icon;
            return (
              <button
                key={s}
                onClick={() => setStatusFilter(s === statusFilter ? "All" : s)}
                className={`flex flex-col items-center justify-center p-3 rounded-2xl border-2 transition-all ${
                  statusFilter === s 
                    ? `${config.bg} ${config.border} shadow-sm scale-[1.02]` 
                    : "bg-white border-slate-50 hover:border-slate-100 shadow-sm hover:shadow"
                }`}
              >
                <div className={`p-2 rounded-xl mb-1 ${statusFilter === s ? "bg-white/50" : config.bg}`}>
                  <Icon size={18} className={config.color} />
                </div>
                <p className={`text-lg font-black ${statusFilter === s ? config.color : "text-slate-700"}`}>{count}</p>
                <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">{s}</p>
              </button>
            );
          })}
        </div>
      )}

      {/* Tabs */}
      <div className="flex border-b border-slate-100 overflow-x-auto no-scrollbar">
        {[
          ["all", "📋 All"],
          ["donation", "🩸 Donation"],
          ["receive", "💉 Receive"],
        ].map(([val, label]) => (
          <button
            key={val}
            onClick={() => { setTab(val); setStatusFilter("All"); }}
            className={`px-6 py-3 text-sm font-black border-b-2 transition whitespace-nowrap ${
              tab === val ? "border-primary text-primary" : "border-transparent text-slate-400 hover:text-slate-600"
            }`}
          >
            {label} Requests
          </button>
        ))}
      </div>

      {/* Status filter pills */}
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest mr-1">Filter Status:</span>
        {STATUSES.map((s) => {
          const config = STATUS_CONFIG[s];
          const Icon = config.icon;
          const count = all.filter((r) => r.status === s).length;
          
          return (
            <button
              key={s}
              onClick={() => setStatusFilter(s)}
              className={`flex items-center gap-2 px-3 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${
                statusFilter === s
                  ? "bg-slate-800 text-white shadow-lg scale-105"
                  : "bg-white border border-slate-200 text-slate-500 hover:border-slate-400"
              }`}
            >
              <Icon size={12} className={statusFilter === s ? "text-white" : config.color} />
              {s}
              {s !== "All" && (
                <span className={`ml-1 px-1.5 py-0.5 rounded-md text-[9px] ${statusFilter === s ? "bg-white/20 text-white" : "bg-slate-100 text-slate-500"}`}>
                  {count}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {isLoading ? (
        <LoadingSpinner />
      ) : requests.length === 0 ? (
        <EmptyState
          icon={RiFileList3Line}
          title="No requests"
          message={`No ${statusFilter.toLowerCase()} ${tab} requests found.`}
        />
      ) : (
        <div className="grid gap-3">
          {requests.map((r) => (
            <div
              key={r._id}
              className={`bg-white rounded-2xl p-5 shadow-sm border-2 transition-all hover:shadow-md ${
                r.isUrgent && r.status === "Pending"
                  ? "border-red-200 bg-red-50/20"
                  : "border-slate-100 hover:border-slate-200"
              }`}
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                {/* Left: Request Info */}
                <div className="flex items-start gap-4 flex-1 min-w-0">
                  {/* Icon */}
                  <div className={`w-12 h-12 rounded-2xl flex items-center justify-center flex-shrink-0 ${
                    (r.requestId || tab === "donation") ? "bg-red-50" : "bg-blue-50"
                  }`}>
                    {(r.requestId || tab === "donation")
                      ? <RiDropLine size={22} className="text-red-500" />
                      : <RiUserLine size={22} className="text-blue-500" />
                    }
                  </div>

                  {/* Details */}
                  <div className="flex-1 min-w-0 space-y-2">
                    {/* Row 1: ID + Badges */}
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-[10px] font-black text-slate-400 font-mono bg-slate-50 px-2 py-0.5 rounded">
                        #{r.requestId || r.receiveId || r._id?.slice(-6)}
                      </span>
                      <BloodTypeBadge type={r.bloodType} />
                      {r.donationType && <DonationTypeBadge type={r.donationType} />}
                      {r.isUrgent && (
                        <span className="flex items-center gap-1 text-[10px] font-black text-red-600 bg-red-50 px-2.5 py-1 rounded-full uppercase tracking-widest border border-red-200">
                          <RiAlertLine size={11} /> URGENT
                        </span>
                      )}
                      <StatusBadge status={r.status} />
                    </div>

                    {/* Row 2: Requester */}
                    <div className="flex items-center gap-2">
                      <RiUserLine size={13} className="text-slate-400 flex-shrink-0" />
                      {r.userId ? (
                        <span className="text-sm font-bold text-slate-700">
                          {r.userId.firstName} {r.userId.lastName}
                          {r.userId.email && (
                            <span className="ml-2 text-xs font-normal text-slate-400">{r.userId.email}</span>
                          )}
                        </span>
                      ) : (
                        <span className="text-xs text-slate-400 italic">Anonymous</span>
                      )}
                    </div>

                    {/* Row 3: Date + Notes */}
                    <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500">
                      <span className="flex items-center gap-1">
                        <RiTimeLine size={12} />
                        {formatDate(r.date || r.receivedDate || r.createdAt)}
                        {r.date && ` · ${formatTime(r.date)}`}
                      </span>
                      {r.notes && (
                        <span className="text-slate-400 italic truncate max-w-[200px]">&quot;{r.notes}&quot;</span>
                      )}
                    </div>
                  </div>
                </div>

                {/* Right: Actions */}
                <div className="flex items-center gap-2 flex-shrink-0">
                  {(r.requestId || tab === "donation") && r.status === "Pending" && (
                    <>
                      <button
                        onClick={() => setConfirmAction({ id: r._id, type: "Approved" })}
                        className="flex items-center gap-1.5 px-3 py-2 bg-green-50 text-green-600 border border-green-200 rounded-xl hover:bg-green-100 transition text-xs font-bold"
                        title="Approve & Schedule for Inventory"
                      >
                        <RiCheckboxCircleLine size={15} /> Approve
                      </button>
                      <Link
                        to={`/hospital/requests/donation/${r._id}`}
                        className="flex items-center gap-1.5 px-3 py-2 bg-blue-50 text-blue-600 border border-blue-200 rounded-xl hover:bg-blue-100 transition text-xs font-bold"
                        title="Match with Patient"
                      >
                        <RiLinksLine size={15} /> Match
                      </Link>
                    </>
                  )}
                  {(r.receiveId || tab === "receive") && r.status === "Pending" && (
                    <Link
                      to={`/hospital/requests/receive/${r._id}`}
                      className="flex items-center gap-1.5 px-3 py-2 bg-purple-50 text-purple-600 border border-purple-200 rounded-xl hover:bg-purple-100 transition text-xs font-bold"
                    >
                      <RiCalendarCheckLine size={15} /> Fulfill
                    </Link>
                  )}
                  <Link
                    to={`/hospital/requests/${r.requestId ? 'donation' : 'receive'}/${r._id}`}
                    className="flex items-center gap-1.5 px-3 py-2 bg-slate-50 text-slate-500 border border-slate-200 rounded-xl hover:bg-slate-100 transition text-xs font-bold"
                    title="View Full Details"
                  >
                    <RiArrowRightLine size={15} /> Details
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Confirmation Dialog */}
      <ConfirmDialog
        open={!!confirmAction}
        title="Confirm Approval"
        message="This will approve the donation request and schedule an appointment for the donor. A confirmation email will be sent. Continue?"
        onConfirm={() => handleReview({ id: confirmAction.id, status: confirmAction.type })}
        onCancel={() => setConfirmAction(null)}
        confirmLabel="Approve & Schedule"
        isLoading={isReviewing}
      />
    </div>
  );
};

export default HospitalRequestsPage;
