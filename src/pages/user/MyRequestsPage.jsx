import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import {
  getMyRequests,
  cancelRequest,
  respondToDonation,
} from "../../api/user.api";
import LoadingSpinner from "../../components/shared/LoadingSpinner.jsx";
import RequestCard from "../../components/cards/RequestCard.jsx";
import ConfirmDialog from "../../components/shared/ConfirmDialog.jsx";
import EmptyState from "../../components/shared/EmptyState.jsx";
import { RiDropLine, RiAddLine, RiRefreshLine } from "react-icons/ri";
import toast from "react-hot-toast";
import { useState } from "react";

const MyRequestsPage = () => {
  const [tab, setTab] = useState("donation");
  const [confirm, setConfirm] = useState(null);
  const qc = useQueryClient();

  const { data, isLoading, dataUpdatedAt } = useQuery({
    queryKey: ["my-requests", tab],
    queryFn: () => getMyRequests(tab),
    refetchInterval: 15000, // auto-refresh every 15 seconds
    refetchIntervalInBackground: false,
  });
  const requests = data?.data || [];

  const cancelMut = useMutation({
    mutationFn: ({ type, id }) => cancelRequest(type, id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["my-requests"] });
      toast.success("Request cancelled");
    },
    onError: (e) => toast.error(e.response?.data?.message || "Cancel failed"),
  });

  const respondMut = useMutation({
    mutationFn: ({ id, response }) => respondToDonation(id, { response }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["my-requests"] });
      toast.success("Response sent");
    },
    onError: (e) => toast.error(e.response?.data?.message || "Response failed"),
  });

  const lastUpdated = dataUpdatedAt
    ? new Date(dataUpdatedAt).toLocaleTimeString()
    : null;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-black text-slate-800">My Requests</h1>
          {lastUpdated && (
            <p className="text-xs text-slate-400 mt-0.5 flex items-center gap-1">
              <RiRefreshLine size={11} /> Last updated {lastUpdated}
            </p>
          )}
        </div>
        <div className="flex gap-2">
          <Link
            to="/requests/donate"
            className="flex items-center gap-1.5 bg-primary text-white text-sm font-bold px-4 py-2 rounded-xl hover:opacity-90 transition"
          >
            <RiAddLine size={16} /> Donate
          </Link>
          <Link
            to="/requests/receive"
            className="flex items-center gap-1.5 bg-[#0060a8] text-white text-sm font-bold px-4 py-2 rounded-xl hover:opacity-90 transition"
          >
            <RiAddLine size={16} /> Request
          </Link>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-slate-100">
        {[
          ["donation", "Donation Requests"],
          ["receive", "Receive Requests"],
        ].map(([val, label]) => (
          <button
            key={val}
            onClick={() => setTab(val)}
            className={`px-5 py-3 text-sm font-bold border-b-2 transition ${tab === val ? "border-primary text-primary" : "border-transparent text-slate-400 hover:text-slate-600"}`}
          >
            {label}
          </button>
        ))}
      </div>

      {isLoading ? (
        <LoadingSpinner />
      ) : requests.length === 0 ? (
        <EmptyState
          icon={RiDropLine}
          title="No requests yet"
          message={`You have no ${tab} requests.`}
        />
      ) : (
        <div className="grid md:grid-cols-2 gap-4">
          {requests.map((r) => (
            <RequestCard
              key={r._id}
              request={r}
              type={tab}
              onCancel={(id) => setConfirm({ id, type: tab })}
              onRespond={(id, response) => respondMut.mutate({ id, response })}
            />
          ))}
        </div>
      )}

      <ConfirmDialog
        open={!!confirm}
        message="Are you sure you want to cancel this request?"
        onConfirm={() => {
          cancelMut.mutate(confirm);
          setConfirm(null);
        }}
        onCancel={() => setConfirm(null)}
        confirmLabel="Cancel Request"
      />
    </div>
  );
};

export default MyRequestsPage;
