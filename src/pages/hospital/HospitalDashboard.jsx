import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { getHospitalDashboard, triggerLowStockAlert } from "../../api/hospital.api";
import LoadingSpinner from "../../components/shared/LoadingSpinner.jsx";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";
import {
  RiFileList3Line,
  RiAlertLine,
  RiArrowRightLine,
  RiNotificationLine,
  RiCheckLine,
} from "react-icons/ri";
import { MdBloodtype } from "react-icons/md";

const StatCard = ({ label, value, color, border }) => (
  <div className={`bg-white rounded-xl p-5 shadow-sm border-l-4 ${border}`}>
    <p className={`text-3xl font-black ${color}`}>{value ?? "—"}</p>
    <p className="text-xs text-slate-400 font-semibold uppercase tracking-wide mt-1">
      {label}
    </p>
  </div>
);

const HospitalDashboard = () => {
  const [alertedItems, setAlertedItems] = useState({});
  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ["hospital-dashboard"],
    queryFn: getHospitalDashboard,
    refetchInterval: 30000,
    refetchIntervalInBackground: false,
  });

  const alertMutation = useMutation({
    mutationFn: triggerLowStockAlert,
    onSuccess: (_, inventoryId) => {
      setAlertedItems((prev) => ({ ...prev, [inventoryId]: true }));
      queryClient.invalidateQueries({ queryKey: ["hospital-dashboard"] });
    },
  });

  const stats = data?.data;

  const chartData = [
    {
      name: "Pending",
      Donation: stats?.requests?.donation?.pending || 0,
      Receive: stats?.requests?.receive?.pending || 0,
    },
    {
      name: "Scheduled",
      Donation: stats?.appointments?.scheduled || 0,
      Receive: 0,
    },
    {
      name: "Completed",
      Donation: stats?.appointments?.completed || 0,
      Receive: 0,
    },
  ];

  if (isLoading) return <LoadingSpinner fullPage />;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-black text-slate-800">
          Hospital Dashboard
        </h1>
        <div className="flex gap-3">
          <Link
            to="/hospital/requests"
            className="flex items-center gap-1.5 bg-[#0060a8] text-white text-sm font-bold px-4 py-2 rounded-xl hover:opacity-90 transition"
          >
            <RiFileList3Line size={16} /> Review Requests
          </Link>
          <Link
            to="/hospital/alerts"
            className="flex items-center gap-1.5 bg-primary text-white text-sm font-bold px-4 py-2 rounded-xl hover:opacity-90 transition"
          >
            <RiAlertLine size={16} /> Send Alert
          </Link>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        <StatCard
          label="Pending Donations"
          value={stats?.requests?.donation?.pending}
          color="text-[#0060a8]"
          border="border-[#0060a8]"
        />
        <StatCard
          label="Pending Receives"
          value={stats?.requests?.receive?.pending}
          color="text-[#b7131a]"
          border="border-[#b7131a]"
        />
        <StatCard
          label="Urgent Receives"
          value={stats?.requests?.receive?.urgent}
          color="text-[#8a30b0]"
          border="border-[#8a30b0]"
        />
        <StatCard
          label="Scheduled Appts"
          value={stats?.appointments?.scheduled}
          color="text-green-600"
          border="border-green-400"
        />
        <StatCard
          label="Low Inventory"
          value={stats?.inventory?.lowStockCount}
          color="text-orange-500"
          border="border-orange-400"
        />
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Chart */}
        <div className="bg-white rounded-xl p-6 shadow-sm border border-slate-100">
          <h3 className="font-black text-slate-700 mb-4">Requests Overview</h3>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={chartData}>
              <XAxis dataKey="name" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} />
              <Tooltip />
              <Legend />
              <Bar dataKey="Donation" fill="#b7131a" radius={[4, 4, 0, 0]} />
              <Bar dataKey="Receive" fill="#0060a8" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Low inventory */}
        <div className="bg-white rounded-xl p-6 shadow-sm border border-slate-100">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-black text-slate-700">Critical Inventory</h3>
              {stats?.inventory?.lowStockCount > 0 && (
                <p className="text-xs text-red-500 font-semibold mt-0.5">
                  {stats.inventory.lowStockCount} blood type{stats.inventory.lowStockCount !== 1 ? "s" : ""} below threshold
                </p>
              )}
            </div>
            <Link
              to="/hospital/inventory"
              className="text-xs text-primary font-bold hover:underline flex items-center gap-1"
            >
              Manage <RiArrowRightLine size={12} />
            </Link>
          </div>
          {!stats?.inventory?.lowStockItems?.length ? (
            <p className="text-slate-400 text-sm text-center py-6">
              All blood types at adequate levels
            </p>
          ) : (
            <div className="space-y-3">
              {[...(stats.inventory.lowStockItems || [])]
                .sort((a, b) => a.availableBags - b.availableBags)
                .slice(0, 5)
                .map((item) => {
                  const isCritical = item.availableBags === 0;
                  const threshold = item.lowStockThreshold ?? item.requiredBags ?? 5;
                  const alerted = alertedItems[item._id];
                  return (
                    <div
                      key={item._id}
                      className={`flex items-center gap-3 p-2 rounded-lg ${isCritical ? "bg-red-50" : "bg-amber-50"}`}
                    >
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${isCritical ? "bg-red-500" : "bg-amber-500"}`}>
                        <MdBloodtype size={16} className="text-white" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-sm">{item.bloodType}</span>
                          <RiAlertLine size={13} className={isCritical ? "text-red-500" : "text-amber-500"} />
                        </div>
                        <p className="text-xs text-slate-500">
                          <span className={`font-black ${isCritical ? "text-red-600" : "text-amber-600"}`}>
                            {item.availableBags}
                          </span>
                          {" / "}
                          <span className="text-slate-400">{threshold} threshold</span>
                        </p>
                      </div>
                      <button
                        onClick={() => alertMutation.mutate(item._id)}
                        disabled={alerted || alertMutation.isPending}
                        className={`flex items-center gap-1 text-xs font-bold px-2 py-1 rounded-lg transition flex-shrink-0 ${
                          alerted
                            ? "bg-green-100 text-green-600"
                            : "bg-white border border-slate-200 text-slate-600 hover:bg-slate-50"
                        }`}
                        title="Send donor alert"
                      >
                        {alerted ? (
                          <><RiCheckLine size={12} /> Sent</>
                        ) : (
                          <><RiNotificationLine size={12} /> Alert</>
                        )}
                      </button>
                    </div>
                  );
                })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default HospitalDashboard;
