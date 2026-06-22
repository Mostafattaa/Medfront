import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import {
  getInventory,
  addInventory,
  updateInventory,
  generateInventoryReport,
} from "../../api/hospital.api";
import LoadingSpinner from "../../components/shared/LoadingSpinner.jsx";
import {
  RiAddLine,
  RiFileList3Line,
  RiDropLine,
  RiEdit2Line,
  RiAlertLine,
  RiCloseLine,
} from "react-icons/ri";
import toast from "react-hot-toast";

const ALL_BLOOD_TYPES = ["O-", "O+", "A-", "A+", "B-", "B+", "AB-", "AB+"];
const ALL_PLASMA_TYPES = ["O", "A", "B", "AB"];

// Merge fetched inventory with zero-defaults for all blood types
const mergeInventory = (fetched, types, donationType = "blood") => {
  return types.map((type) => {
    const existing = fetched.find(
      (i) =>
        i.bloodType === type && (i.donationType || "blood") === donationType,
    );
    return (
      existing || {
        bloodType: type,
        donationType,
        availableBags: 0,
        requiredBags: 0,
        _id: null,
        isDefault: true,
      }
    );
  });
};

// 4-tier inventory status
const getInventoryStatus = (available, required) => {
  if (required <= 0) return { label: "Unconfigured", color: "slate", pct: 0 };
  const pct = Math.min(100, Math.round((available / required) * 100));
  if (pct === 0) return { label: "Critical", color: "red", pct };
  if (pct <= 25) return { label: "Critical", color: "red", pct };
  if (pct <= 50) return { label: "Low", color: "orange", pct };
  if (pct <= 75) return { label: "Moderate", color: "yellow", pct };
  return { label: "Healthy", color: "green", pct };
};

const STATUS_STYLES = {
  red:    { badge: "bg-red-100 text-red-700",     bar: "bg-red-500",    border: "border-red-200",    icon: "text-red-500"    },
  orange: { badge: "bg-orange-100 text-orange-700", bar: "bg-orange-500", border: "border-orange-200", icon: "text-orange-500" },
  yellow: { badge: "bg-yellow-100 text-yellow-700", bar: "bg-yellow-400", border: "border-yellow-200", icon: "text-yellow-500" },
  green:  { badge: "bg-green-100 text-green-700",  bar: "bg-green-500",  border: "border-slate-100",  icon: "text-green-500"  },
  slate:  { badge: "bg-slate-100 text-slate-500",  bar: "bg-slate-300",  border: "border-slate-100",  icon: "text-slate-400"  },
};

const InventoryCard = ({ item, onEdit }) => {
  const { label, color, pct } = getInventoryStatus(item.availableBags, item.requiredBags);
  const styles = STATUS_STYLES[color];
  const isEmpty = item.isDefault;
  const showAlert = !isEmpty && color !== "green" && color !== "slate";

  return (
    <div className={`bg-white rounded-xl p-4 shadow-sm border-2 transition hover:shadow-md ${styles.border}`}>
      <div className="flex items-start justify-between mb-3">
        <div>
          <div className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-black ${showAlert ? `bg-red-50 text-red-700` : "bg-slate-50 text-slate-700"}`}>
            <RiDropLine size={12} />
            {item.bloodType}
          </div>
          {!isEmpty && (
            <div className={`inline-flex items-center gap-1 mt-1.5 px-2 py-0.5 rounded-full text-[10px] font-black ${styles.badge}`}>
              {showAlert && <RiAlertLine size={10} className={styles.icon} />}
              {label}
            </div>
          )}
        </div>
        <button
          onClick={() => onEdit(item)}
          className="w-7 h-7 flex items-center justify-center rounded-lg bg-slate-50 hover:bg-slate-100 transition text-slate-500"
        >
          <RiEdit2Line size={13} />
        </button>
      </div>

      <div className="space-y-2">
        <div className="flex justify-between text-xs">
          <span className="text-slate-400 font-semibold">Available</span>
          <span className={`font-black ${showAlert ? "text-red-600" : "text-slate-700"}`}>
            {item.availableBags}{" "}
            <span className="font-normal text-slate-400">/ {item.requiredBags} bags</span>
          </span>
        </div>
        {item.requiredBags > 0 ? (
          <>
            <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-500 ${styles.bar}`}
                style={{ width: `${pct}%` }}
              />
            </div>
            <p className="text-[10px] text-slate-400 text-right font-semibold">{pct}% of required</p>
          </>
        ) : (
          <div className="w-full h-2 bg-slate-100 rounded-full">
            <div className="h-full w-0 rounded-full bg-slate-300" />
          </div>
        )}
        {isEmpty && (
          <p className="text-xs text-slate-400 italic">
            Not configured — click edit to set quantities
          </p>
        )}
      </div>
    </div>
  );
};

const InventoryPage = () => {
  const [tab, setTab] = useState("blood"); // 'blood' | 'plasma'
  const [showForm, setShowForm] = useState(false);
  const [editItem, setEditItem] = useState(null);
  const [report, setReport] = useState(null);
  const qc = useQueryClient();
  const { register, handleSubmit, reset, setValue } = useForm();

  const { data, isLoading } = useQuery({
    queryKey: ["inventory"],
    queryFn: getInventory,
    refetchInterval: 30000,
  });
  const rawInventory = Array.isArray(data?.data) ? data.data : [];

  const bloodInventory = mergeInventory(rawInventory, ALL_BLOOD_TYPES, "blood");
  const plasmaInventory = mergeInventory(
    rawInventory,
    ALL_PLASMA_TYPES,
    "plasma",
  );

  const inventory = tab === "blood" ? bloodInventory : plasmaInventory;

  const addMut = useMutation({
    mutationFn: addInventory,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["inventory"] });
      toast.success("Inventory added");
      reset();
      setShowForm(false);
    },
    onError: (e) =>
      toast.error(e.response?.data?.message || "Failed to add inventory"),
  });

  const updateMut = useMutation({
    mutationFn: ({ id, data }) => updateInventory(id, data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["inventory"] });
      toast.success("Updated");
      setEditItem(null);
      setShowForm(false);
      reset();
    },
    onError: (e) =>
      toast.error(e.response?.data?.message || "Failed to update"),
  });

  const reportMut = useMutation({
    mutationFn: generateInventoryReport,
    onSuccess: (res) => setReport(res.data),
    onError: () => toast.error("Report generation failed"),
  });

  const handleEdit = (item) => {
    setEditItem(item);
    setValue("bloodType", item.bloodType);
    setValue("availableBags", item.availableBags);
    setValue("requiredBags", item.requiredBags);
    setShowForm(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const onSubmit = (data) => {
    if (editItem && !editItem.isDefault) {
      updateMut.mutate({ id: editItem._id, data });
    } else {
      addMut.mutate(data);
    }
  };

  const lowCount = inventory.filter((i) => {
    const { color } = getInventoryStatus(i.availableBags, i.requiredBags);
    return color === "red" || color === "orange" || color === "yellow";
  }).length;

  if (isLoading) return <LoadingSpinner fullPage />;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-black text-slate-800">
            Blood Inventory
          </h1>
          {lowCount > 0 && (
            <div className="flex items-center gap-1.5 mt-1">
              <RiAlertLine size={14} className="text-red-500" />
              <p className="text-sm font-bold text-red-500">
                {lowCount} blood type{lowCount > 1 ? "s" : ""} need attention (Critical / Low / Moderate)
              </p>
            </div>
          )}
        </div>
        <div className="flex gap-3">
          <button
            onClick={() => reportMut.mutate()}
            disabled={reportMut.isPending}
            className="flex items-center gap-1.5 border border-slate-200 text-slate-600 text-sm font-bold px-4 py-2 rounded-xl hover:bg-slate-50 transition disabled:opacity-60"
          >
            <RiFileList3Line size={16} /> Generate Report
          </button>
          <button
            onClick={() => {
              setEditItem(null);
              reset();
              setShowForm(!showForm);
            }}
            className="flex items-center gap-1.5 bg-[#0060a8] text-white text-sm font-bold px-4 py-2 rounded-xl hover:opacity-90 transition"
          >
            <RiAddLine size={16} /> Add / Update
          </button>
        </div>
      </div>

      {/* Resource Tabs */}
      <div className="flex border-b border-slate-100 mb-6">
        {[
          ["blood", "Whole Blood"],
          ["plasma", "Plasma"],
        ].map(([val, label]) => (
          <button
            key={val}
            onClick={() => {
              setTab(val);
              setShowForm(false);
              setEditItem(null);
              reset();
            }}
            className={`px-5 py-3 text-sm font-bold border-b-2 transition ${tab === val ? "border-primary text-primary" : "border-transparent text-slate-400 hover:text-slate-600"}`}
          >
            {label}
          </button>
        ))}
      </div>

      {showForm && (
        <div className="bg-white rounded-xl p-6 shadow-sm border border-slate-100">
          <h3 className="font-bold text-slate-700 mb-4">
            {editItem && !editItem.isDefault
              ? `Edit — ${editItem.bloodType}`
              : "Add Inventory Entry"}
          </h3>
          <form
            onSubmit={handleSubmit(onSubmit)}
            className="grid md:grid-cols-4 gap-4 items-end"
          >
            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase mb-1.5">
                Blood Type
              </label>
              <select
                {...register("bloodType", { required: true })}
                disabled={editItem && !editItem.isDefault}
                className="w-full px-3 py-2.5 rounded-xl border border-slate-200 focus:border-primary outline-none text-sm bg-white disabled:bg-slate-50"
              >
                <option value="">Select</option>
                {(tab === "blood" ? ALL_BLOOD_TYPES : ALL_PLASMA_TYPES).map(
                  (t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ),
                )}
              </select>
            </div>
            <input type="hidden" {...register("donationType")} value={tab} />
            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase mb-1.5">
                Available Bags
              </label>
              <input
                type="number"
                min={0}
                {...register("availableBags", { required: true })}
                className="w-full px-3 py-2.5 rounded-xl border border-slate-200 focus:border-primary outline-none text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase mb-1.5">
                Required Bags
              </label>
              <input
                type="number"
                min={0}
                {...register("requiredBags", { required: true })}
                className="w-full px-3 py-2.5 rounded-xl border border-slate-200 focus:border-primary outline-none text-sm"
              />
            </div>
            <div className="flex gap-2">
              <button
                type="submit"
                disabled={addMut.isPending || updateMut.isPending}
                className="flex-1 bg-primary text-white font-bold py-2.5 rounded-xl hover:opacity-90 transition disabled:opacity-60 text-sm"
              >
                {addMut.isPending || updateMut.isPending
                  ? "Saving..."
                  : editItem && !editItem.isDefault
                    ? "Update"
                    : "Add"}
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowForm(false);
                  setEditItem(null);
                  reset();
                }}
                className="px-3 border border-slate-200 text-slate-500 rounded-xl hover:bg-slate-50 transition text-sm"
              >
                <RiCloseLine size={16} />
              </button>
            </div>
          </form>
        </div>
      )}

      {/* All 8 blood type cards — always shown */}
      <div>
        <h2 className="text-xs font-black text-slate-400 uppercase tracking-wider mb-3 flex items-center gap-2">
          <RiDropLine size={13} /> Blood Types
        </h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {inventory.map((item) => (
            <InventoryCard
              key={item.bloodType}
              item={item}
              onEdit={handleEdit}
            />
          ))}
        </div>
      </div>

      {/* Report modal */}
      {report && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-4"
          onClick={() => setReport(null)}
        >
          <div
            className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[80vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-5 border-b border-slate-100 flex items-center justify-between">
              <h3 className="font-black text-slate-800">Inventory Report</h3>
              <button
                onClick={() => setReport(null)}
                className="text-slate-400 hover:text-slate-600 font-bold"
              >
                <RiCloseLine size={20} />
              </button>
            </div>
            <pre className="p-5 text-xs text-slate-600 overflow-x-auto bg-slate-50 rounded-b-2xl">
              {JSON.stringify(report, null, 2)}
            </pre>
          </div>
        </div>
      )}
    </div>
  );
};

export default InventoryPage;
