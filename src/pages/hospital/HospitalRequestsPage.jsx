import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { getRequests } from "../../api/hospital.api";
import LoadingSpinner from "../../components/shared/LoadingSpinner.jsx";
import BloodTypeBadge from "../../components/shared/BloodTypeBadge.jsx";
import StatusBadge from "../../components/shared/StatusBadge.jsx";
import EmptyState from "../../components/shared/EmptyState.jsx";
import {
  RiFileList3Line,
  RiAlertLine,
  RiArrowRightLine,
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

  const { data, isLoading, dataUpdatedAt } = useQuery({
    queryKey: ["hospital-requests", tab],
    queryFn: () => getRequests(tab),
    refetchInterval: 15000,
    refetchIntervalInBackground: false,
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
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-black text-slate-800">Requests</h1>
          {lastUpdated && (
            <p className="text-xs text-slate-400 mt-0.5 flex items-center gap-1">
              <RiRefreshLine size={11} /> Auto-refreshing · Last updated{" "}
              {lastUpdated}
            </p>
          )}
        </div>
        {urgentCount > 0 && (
          <div className="flex items-center gap-2 bg-red-50 border border-red-200 rounded-xl px-3 py-2">
            <RiAlertLine size={15} className="text-red-600" />
            <span className="text-sm font-black text-red-700">
              {urgentCount} urgent pending
            </span>
          </div>
        )}
      </div>

      {/* Tabs */}
      <div className="flex border-b border-slate-100">
        {[
          ["donation", "Donation"],
          ["receive", "Receive"],
        ].map(([val, label]) => (
          <button
            key={val}
            onClick={() => setTab(val)}
            className={`px-5 py-3 text-sm font-bold border-b-2 transition ${tab === val ? "border-primary text-primary" : "border-transparent text-slate-400 hover:text-slate-600"}`}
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
            className={`px-3 py-1.5 rounded-full text-xs font-bold transition ${statusFilter === s ? "bg-slate-800 text-white" : "bg-slate-100 text-slate-500 hover:bg-slate-200"}`}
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
        <div className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-100">
                <th className="px-4 py-3 text-left text-xs font-black text-slate-400 uppercase">
                  ID
                </th>
                <th className="px-4 py-3 text-left text-xs font-black text-slate-400 uppercase">
                  Requester
                </th>
                <th className="px-4 py-3 text-left text-xs font-black text-slate-400 uppercase">
                  Blood Type
                </th>
                <th className="px-4 py-3 text-left text-xs font-black text-slate-400 uppercase">
                  Date
                </th>
                <th className="px-4 py-3 text-left text-xs font-black text-slate-400 uppercase">
                  Priority
                </th>
                <th className="px-4 py-3 text-left text-xs font-black text-slate-400 uppercase">
                  Status
                </th>
                <th className="px-4 py-3" />
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {requests.map((r) => (
                <tr
                  key={r._id}
                  className={`hover:bg-slate-50 transition ${r.isUrgent && r.status === "Pending" ? "border-l-4 border-l-red-500" : ""}`}
                >
                  <td className="px-4 py-3 text-xs text-slate-400 font-mono">
                    #{r.requestId || r.receiveId}
                  </td>
                  <td className="px-4 py-3">
                    {r.userId ? (
                      <span className="text-sm font-semibold text-slate-700">
                        {r.userId.firstName} {r.userId.lastName}
                      </span>
                    ) : (
                      <span className="text-xs text-slate-400">—</span>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <BloodTypeBadge type={r.bloodType} />
                  </td>
                  <td className="px-4 py-3 text-slate-600 font-medium">
                    {formatDate(r.date || r.receivedDate)}
                  </td>
                  <td className="px-4 py-3">
                    {r.isUrgent ? (
                      <span className="flex items-center gap-1 text-xs font-black text-red-600 bg-red-50 px-2 py-0.5 rounded-full">
                        <RiAlertLine size={11} /> URGENT
                      </span>
                    ) : (
                      <span className="text-xs text-slate-400">Normal</span>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <StatusBadge status={r.status} />
                  </td>
                  <td className="px-4 py-3">
                    <Link
                      to={`/hospital/requests/${tab}/${r._id}`}
                      className="text-primary hover:underline flex items-center gap-1 text-xs font-bold"
                    >
                      {r.status === "Pending" ? "Review" : "View"}{" "}
                      <RiArrowRightLine size={12} />
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default HospitalRequestsPage;
