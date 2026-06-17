import { useState, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { getRequests, reviewRequest } from "../../api/hospital.api";
import LoadingSpinner from "../../components/shared/LoadingSpinner.jsx";
import BloodTypeBadge from "../../components/shared/BloodTypeBadge.jsx";
import StatusBadge from "../../components/shared/StatusBadge.jsx";
import DonationTypeBadge from "../../components/shared/DonationTypeBadge.jsx";
import ConfirmDialog from "../../components/shared/ConfirmDialog.jsx";
import Pagination from "../../components/shared/Pagination.jsx";
import toast from "react-hot-toast";
import {
  RiFileList3Line,
  RiAlertLine,
  RiArrowRightLine,
  RiCalendarCheckLine,
  RiLinksLine,
  RiRefreshLine,
  RiCheckboxCircleLine,
  RiSearchLine,
  RiDropLine,
  RiUserLine,
} from "react-icons/ri";
import { formatDate } from "../../utils/dateUtils";

const STATUSES = ["All", "Pending", "Matched", "Approved", "Completed", "Rejected", "Cancelled"];

const STATUS_CONFIG = {
  All:       { color: "text-slate-600",  bg: "bg-slate-50",   border: "border-slate-200"  },
  Pending:   { color: "text-yellow-600", bg: "bg-yellow-50",  border: "border-yellow-200" },
  Matched:   { color: "text-blue-600",   bg: "bg-blue-50",    border: "border-blue-200"   },
  Approved:  { color: "text-green-600",  bg: "bg-green-50",   border: "border-green-200"  },
  Completed: { color: "text-teal-600",   bg: "bg-teal-50",    border: "border-teal-100"   },
  Rejected:  { color: "text-red-600",    bg: "bg-red-50",     border: "border-red-200"    },
  Cancelled: { color: "text-gray-400",   bg: "bg-gray-50",    border: "border-gray-200"   },
};

const HospitalRequestsPage = () => {
  const [tab, setTab] = useState("all");
  const [statusFilter, setStatusFilter] = useState("All");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const PER_PAGE = 10;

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
  const allReceives  = data?.data?.receive  || [];

  const all =
    tab === "all"
      ? [...allDonations, ...allReceives].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
      : tab === "donation"
      ? allDonations
      : allReceives;

  const filteredByStatus =
    statusFilter === "All" ? all : all.filter((r) => r.status === statusFilter);

  const filtered = filteredByStatus.filter((r) => {
    if (!search) return true;
    const name      = r.userId ? `${r.userId.firstName} ${r.userId.lastName}`.toLowerCase() : "";
    const email     = r.userId?.email?.toLowerCase() || "";
    const id        = String(r.requestId || r.receiveId || r._id || "").toLowerCase();
    const bloodType = (r.bloodType || "").toLowerCase();
    const notes     = (r.notes || "").toLowerCase();
    const s         = search.toLowerCase();
    return name.includes(s) || email.includes(s) || id.includes(s) || bloodType.includes(s) || notes.includes(s);
  });

  useEffect(() => { setPage(1); }, [tab, statusFilter, search]);

  const totalPages = Math.ceil(filtered.length / PER_PAGE);
  const paginated  = filtered.slice((page - 1) * PER_PAGE, page * PER_PAGE);

  const urgentCount   = all.filter((r) => r.isUrgent && r.status === "Pending").length;
  const lastUpdated   = dataUpdatedAt ? new Date(dataUpdatedAt).toLocaleTimeString() : null;

  return (
    <div className="space-y-8 pb-20 max-w-[1400px] mx-auto animate-fadeIn">
      {/* ── Header ── */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black text-slate-900 tracking-tighter">Requests Board</h1>
          {lastUpdated && (
            <p className="text-xs text-slate-400 mt-1 flex items-center gap-1 font-medium">
              <RiRefreshLine size={13} className="text-[#0060a8]" /> Live Syncing · {lastUpdated}
            </p>
          )}
        </div>
        {urgentCount > 0 && (
          <div className="flex items-center gap-2 bg-red-50 border border-red-100 rounded-2xl px-4 py-2 shadow-sm">
            <RiAlertLine size={16} className="text-red-600 animate-bounce" />
            <span className="text-xs font-black text-red-700 uppercase tracking-widest">
              {urgentCount} URGENT PENDING
            </span>
          </div>
        )}
      </div>

      {/* ── Stats bar ── */}
      {!isLoading && (
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
          {["Pending", "Approved", "Matched", "Completed", "Cancelled"].map((s) => {
            const count  = all.filter((r) => r.status === s).length;
            const config = STATUS_CONFIG[s];
            return (
              <button
                key={s}
                onClick={() => setStatusFilter(s === statusFilter ? "All" : s)}
                className={`flex flex-col items-center justify-center p-4 rounded-2xl border-2 transition-all ${
                  statusFilter === s
                    ? `${config.bg} ${config.border} shadow-md scale-[1.02]`
                    : "bg-white border-slate-50 hover:border-slate-100 shadow-sm hover:shadow"
                }`}
              >
                <p className={`text-2xl font-black ${statusFilter === s ? config.color : "text-slate-700"} tracking-tight`}>{count}</p>
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1">{s}</p>
              </button>
            );
          })}
        </div>
      )}

      {/* ── Controls: Tabs + Search ── */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 bg-white p-4 rounded-3xl border border-slate-100 shadow-sm">
        {/* Tabs */}
        <div className="flex border-b border-slate-100 overflow-x-auto no-scrollbar w-full lg:w-auto">
          {[["all", "📋 All"], ["donation", "🩸 Donation"], ["receive", "💉 Receive"]].map(([val, label]) => (
            <button
              key={val}
              onClick={() => { setTab(val); setStatusFilter("All"); }}
              className={`px-6 py-3 text-sm font-black border-b-2 transition whitespace-nowrap ${
                tab === val ? "border-[#0060a8] text-[#0060a8]" : "border-transparent text-slate-400 hover:text-slate-600"
              }`}
            >
              {label} Requests
            </button>
          ))}
        </div>
        {/* Search */}
        <div className="relative w-full lg:w-80">
          <RiSearchLine className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search name, ID, blood type or notes..."
            className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-2xl text-slate-800 placeholder:text-slate-400 outline-none text-sm focus:border-[#0060a8] focus:bg-white transition"
          />
        </div>
      </div>

      {/* ── Status filter pills ── */}
      <div className="flex flex-wrap items-center gap-3 bg-white p-4 rounded-3xl border border-slate-100 shadow-sm">
        <div className="flex items-center gap-2 px-3 text-slate-400 border-r border-slate-100 mr-2">
          <RiSearchLine size={18} />
          <span className="text-[10px] font-normal uppercase tracking-widest text-slate-400">Filters</span>
        </div>
        {STATUSES.map((s) => (
          <button
            key={s}
            onClick={() => setStatusFilter(s)}
            className={`px-4 py-2 rounded-xl text-[10px] font-normal uppercase tracking-widest transition-all ${
              statusFilter === s
                ? "bg-red-600 text-white ring-4 ring-red-50"
                : "bg-slate-50 text-slate-500 hover:bg-slate-100 hover:text-slate-900"
            }`}
          >
            {s}
          </button>
        ))}
      </div>

      {/* ── Pagination — above table ── */}
      {!isLoading && (
        <Pagination page={page} totalPages={totalPages} onPageChange={setPage} theme="hospital" />
      )}

      {/* ── Table ── */}
      {isLoading ? (
        <LoadingSpinner />
      ) : (
        <div className="bg-white rounded-[2rem] border border-slate-100 shadow-[0_8px_30px_rgb(0,0,0,0.02)] overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-slate-50/50 border-b border-slate-50">
                  {/* Columns vary slightly by tab — always show type badge in "all" tab */}
                  {[
                    "Request ID",
                    tab === "all" ? "Type" : null,
                    "Requester",
                    "Blood Type",
                    tab !== "receive" ? "Donation Type" : null,
                    "Date",
                    "Urgency",
                    "Status",
                    "Actions",
                  ]
                    .filter(Boolean)
                    .map((h) => (
                      <th
                        key={h}
                        className="px-6 py-5 text-left text-[10px] font-normal text-slate-400 uppercase tracking-widest whitespace-nowrap"
                      >
                        {h}
                      </th>
                    ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {paginated.map((r) => {
                  const isReceive = !!r.receiveId;
                  const reqType   = isReceive ? "receive" : "donation";
                  return (
                    <tr
                      key={r._id}
                      className={`hover:bg-slate-50/50 transition ${
                        r.isUrgent && r.status === "Pending" ? "bg-red-50/20" : ""
                      }`}
                    >
                      {/* Request ID */}
                      <td className="px-6 py-5 text-xs text-slate-400 font-mono font-medium tracking-tighter whitespace-nowrap">
                        #{r.requestId || r.receiveId || r._id?.slice(-6)}
                      </td>

                      {/* Type badge — only in "all" tab */}
                      {tab === "all" && (
                        <td className="px-6 py-5">
                          <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest ${
                            isReceive ? "bg-blue-50 text-blue-600" : "bg-red-50 text-red-600"
                          }`}>
                            {isReceive ? <RiUserLine size={11} /> : <RiDropLine size={11} />}
                            {isReceive ? "Receive" : "Donation"}
                          </span>
                        </td>
                      )}

                      {/* Requester */}
                      <td className="px-6 py-5">
                        {r.userId ? (
                          <div className="flex flex-col">
                            <span className="font-semibold text-slate-700">
                              {r.userId.firstName} {r.userId.lastName}
                            </span>
                            <span className="text-[10px] text-slate-400 font-medium">{r.userId.email}</span>
                          </div>
                        ) : (
                          <span className="text-xs text-slate-400 italic">Anonymous</span>
                        )}
                      </td>

                      {/* Blood Type */}
                      <td className="px-6 py-5">
                        <BloodTypeBadge type={r.bloodType} />
                      </td>

                      {/* Donation Type — only on donation / all tabs */}
                      {tab !== "receive" && (
                        <td className="px-6 py-5">
                          {r.donationType ? (
                            <DonationTypeBadge type={r.donationType} />
                          ) : (
                            <span className="text-[10px] text-slate-300 font-medium uppercase tracking-widest">—</span>
                          )}
                        </td>
                      )}

                      {/* Date */}
                      <td className="px-6 py-5 text-slate-500 font-medium text-xs whitespace-nowrap">
                        {formatDate(r.date || r.receivedDate || r.createdAt)}
                      </td>

                      {/* Urgency */}
                      <td className="px-6 py-5">
                        {r.isUrgent ? (
                          <span className="inline-flex items-center gap-1.5 text-[10px] font-bold text-red-600 bg-red-50 px-3 py-1.5 rounded-full uppercase tracking-widest">
                            <RiAlertLine size={14} /> Urgent
                          </span>
                        ) : (
                          <span className="text-[10px] text-slate-300 font-medium uppercase tracking-widest">Standard</span>
                        )}
                      </td>

                      {/* Status */}
                      <td className="px-6 py-5">
                        <StatusBadge status={r.status} />
                      </td>

                      {/* Actions */}
                      <td className="px-6 py-5">
                        <div className="flex items-center gap-2 whitespace-nowrap">
                          {!isReceive && r.status === "Pending" && (
                            <>
                              <button
                                onClick={() => setConfirmAction({ id: r._id, type: "Approved" })}
                                className="flex items-center gap-1.5 px-3 py-1.5 bg-green-50 text-green-600 border border-green-200 rounded-xl hover:bg-green-100 transition text-[10px] font-black uppercase tracking-widest"
                              >
                                <RiCheckboxCircleLine size={13} /> Approve
                              </button>
                              <Link
                                to={`/hospital/requests/donation/${r._id}`}
                                className="flex items-center gap-1.5 px-3 py-1.5 bg-blue-50 text-blue-600 border border-blue-200 rounded-xl hover:bg-blue-100 transition text-[10px] font-black uppercase tracking-widest"
                              >
                                <RiLinksLine size={13} /> Match
                              </Link>
                            </>
                          )}
                          {isReceive && r.status === "Pending" && (
                            <Link
                              to={`/hospital/requests/receive/${r._id}`}
                              className="flex items-center gap-1.5 px-3 py-1.5 bg-purple-50 text-purple-600 border border-purple-200 rounded-xl hover:bg-purple-100 transition text-[10px] font-black uppercase tracking-widest"
                            >
                              <RiCalendarCheckLine size={13} /> Fulfill
                            </Link>
                          )}
                          <Link
                            to={`/hospital/requests/${reqType}/${r._id}`}
                            className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-50 text-slate-600 border border-slate-200 rounded-xl hover:bg-slate-100 transition text-[10px] font-black uppercase tracking-widest"
                          >
                            <RiArrowRightLine size={13} /> Details
                          </Link>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {filtered.length === 0 && (
            <div className="py-20 text-center flex flex-col items-center justify-center">
              <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mb-4">
                <RiFileList3Line size={32} className="text-slate-200" />
              </div>
              <p className="text-slate-400 font-medium text-lg tracking-tight">No requests found</p>
              <p className="text-slate-300 text-sm mt-1">Adjust your filters to see more results.</p>
            </div>
          )}
        </div>
      )}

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
