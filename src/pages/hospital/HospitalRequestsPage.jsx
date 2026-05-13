import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { getRequests, reviewRequest } from "../../api/hospital.api";
import LoadingSpinner from "../../components/shared/LoadingSpinner.jsx";
import BloodTypeBadge from "../../components/shared/BloodTypeBadge.jsx";
import StatusBadge from "../../components/shared/StatusBadge.jsx";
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
} from "react-icons/ri";
import { formatDate } from "../../utils/dateUtils";

const STATUSES = [
  "All",
  "Pending",
  "Matched",
  "Approved",
  "Completed",
  "Rejected",
];

const HospitalRequestsPage = () => {
  const [tab, setTab] = useState("donation");
  const [statusFilter, setStatusFilter] = useState("All");

  const { data, isLoading, dataUpdatedAt, refetch } = useQuery({
    queryKey: ["hospital-requests", tab],
    queryFn: () => getRequests(tab),
    refetchInterval: 15000,
    refetchIntervalInBackground: false,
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

  const all =
    data?.data?.donation || data?.data?.receive
      ? (tab === "donation" ? data?.data?.donation : data?.data?.receive) || []
      : [];
  const requests =
    statusFilter === "All" ? all : all.filter((r) => r.status === statusFilter);

  const urgentCount = all.filter(
    (r) => r.isUrgent && r.status === "Pending",
  ).length;
  const lastUpdated = dataUpdatedAt
    ? new Date(dataUpdatedAt).toLocaleTimeString()
    : null;

  return (
    <div className="space-y-5 animate-fadeIn">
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

      {/* Tabs */}
      <div className="flex border-b border-slate-100 overflow-x-auto no-scrollbar">
        {[
          ["donation", "Donation"],
          ["receive", "Receive"],
        ].map(([val, label]) => (
          <button
            key={val}
            onClick={() => setTab(val)}
            className={`px-6 py-3 text-sm font-black border-b-2 transition whitespace-nowrap ${tab === val ? "border-primary text-primary" : "border-transparent text-slate-400 hover:text-slate-600"}`}
          >
            {label} Requests
          </button>
        ))}
      </div>

      {/* Status filter */}
      <div className="flex flex-wrap gap-2">
        {STATUSES.map((s) => (
          <button
            key={s}
            onClick={() => setStatusFilter(s)}
            className={`px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition flex-1 sm:flex-none text-center ${statusFilter === s ? "bg-slate-800 text-white shadow-md" : "bg-white border border-slate-200 text-slate-500 hover:bg-slate-50"}`}
          >
            {s}
          </button>
        ))}
      </div>

      {isLoading ? (
        <LoadingSpinner />
      ) : requests.length === 0 ? (
        <EmptyState
          icon={RiFileList3Line}
          title="No requests"
          message={`No ${statusFilter.toLowerCase()} ${tab} requests.`}
        />
      ) : (
        <div className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden table-scroll">
          <table className="table-compact text-sm">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-100">
                <th className="table-cell-nowrap text-left text-xs font-black text-slate-400 uppercase tracking-wider">ID</th>
                <th className="table-cell-nowrap text-left text-xs font-black text-slate-400 uppercase tracking-wider">Requester</th>
                <th className="table-cell-nowrap text-left text-xs font-black text-slate-400 uppercase tracking-wider">Blood Type</th>
                <th className="table-cell-nowrap text-left text-xs font-black text-slate-400 uppercase tracking-wider">Date</th>
                <th className="table-cell-nowrap text-left text-xs font-black text-slate-400 uppercase tracking-wider">Priority</th>
                <th className="table-cell-nowrap text-left text-xs font-black text-slate-400 uppercase tracking-wider">Status</th>
                <th className="table-cell-nowrap" />
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {requests.map((r) => (
                <tr
                  key={r._id}
                  className={`hover:bg-slate-50 transition ${r.isUrgent && r.status === "Pending" ? "border-l-4 border-l-red-500" : ""}`}
                >
                  <td className="table-cell-nowrap text-xs text-slate-400 font-mono">
                    #{r.requestId || r.receiveId}
                  </td>
                  <td className="table-cell-nowrap">
                    {r.userId ? (
                      <span className="text-sm font-bold text-slate-700">
                        {r.userId.firstName} {r.userId.lastName}
                      </span>
                    ) : (
                      <span className="text-xs text-slate-400">—</span>
                    )}
                  </td>
                  <td className="table-cell-nowrap">
                    <BloodTypeBadge type={r.bloodType} />
                  </td>
                  <td className="table-cell-nowrap text-slate-600 font-semibold text-xs">
                    {formatDate(r.date || r.receivedDate)}
                  </td>
                  <td className="table-cell-nowrap">
                    {r.isUrgent ? (
                      <span className="flex items-center gap-1 text-[10px] font-black text-red-600 bg-red-50 px-2.5 py-1 rounded-full uppercase tracking-widest">
                        <RiAlertLine size={12} /> URGENT
                      </span>
                    ) : (
                      <span className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">Normal</span>
                    )}
                  </td>
                  <td className="table-cell-nowrap">
                    <StatusBadge status={r.status} />
                  </td>
                  <td className="table-cell-nowrap">
                    <div className="flex items-center gap-2">
                      {tab === "donation" && r.status === "Pending" && (
                        <div className="flex items-center gap-1">
                          <button
                            onClick={() => setConfirmAction({ id: r._id, type: "Approved" })}
                            className="p-2 bg-green-50 text-green-600 rounded-lg hover:bg-green-100 transition shadow-sm border border-green-200"
                            title="Approve & Schedule for Inventory"
                          >
                            <RiCalendarCheckLine size={16} />
                          </button>
                          <Link
                            to={`/hospital/requests/donation/${r._id}`}
                            className="p-2 bg-blue-50 text-blue-600 rounded-lg hover:bg-blue-100 transition shadow-sm border border-blue-200"
                            title="Match with Patient"
                          >
                            <RiLinksLine size={16} />
                          </Link>
                        </div>
                      )}
                      <Link
                        to={`/hospital/requests/${tab}/${r._id}`}
                        className="p-2 bg-slate-50 text-slate-500 rounded-lg hover:bg-slate-100 transition border border-slate-200"
                        title="View Details"
                      >
                        <RiArrowRightLine size={16} />
                      </Link>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {/* Confirmation Dialog */}
      <ConfirmDialog
        open={!!confirmAction}
        title="Confirm Approval"
        message="This will automatically approve the request and schedule an appointment for the donor. An email will be sent to the donor. Continue?"
        onConfirm={() => handleReview({ id: confirmAction.id, status: confirmAction.type })}
        onCancel={() => setConfirmAction(null)}
        confirmLabel="Approve & Schedule"
        isLoading={isReviewing}
      />
    </div>
  );
};

export default HospitalRequestsPage;
