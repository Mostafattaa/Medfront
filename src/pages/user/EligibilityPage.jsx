import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { getEligibility } from "../../api/user.api";
import LoadingSpinner from "../../components/shared/LoadingSpinner.jsx";
import {
  RiDropLine,
  RiHeartPulseLine,
  RiCheckLine,
  RiCloseLine,
  RiCalendarLine,
  RiArrowRightLine,
  RiTimeLine,
  RiRefreshLine,
} from "react-icons/ri";

const EligibilityCard = ({
  title,
  icon: Icon,
  eligible,
  reason,
  nextDate,
  extra,
  color,
  bg,
  border,
}) => {
  const days = nextDate
    ? Math.max(
        0,
        Math.ceil((new Date(nextDate) - new Date()) / (1000 * 60 * 60 * 24)),
      )
    : null;

  return (
    <div
      className={`bg-white rounded-2xl shadow-sm border-2 ${eligible ? border : "border-slate-100"} overflow-hidden`}
    >
      <div className={`p-6 ${eligible ? bg : "bg-slate-50"}`}>
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <div
              className={`w-12 h-12 rounded-xl flex items-center justify-center ${eligible ? bg : "bg-slate-100"}`}
            >
              <Icon size={24} className={eligible ? color : "text-slate-400"} />
            </div>
            <h3 className="font-black text-slate-800 text-lg">{title}</h3>
          </div>
          <div
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-bold ${eligible ? `${bg} ${color}` : "bg-red-50 text-red-600"}`}
          >
            {eligible ? <RiCheckLine size={16} /> : <RiCloseLine size={16} />}
            {eligible ? "Eligible" : "Not Eligible"}
          </div>
        </div>

        {reason && (
          <p className="text-sm text-slate-500 leading-relaxed">{reason}</p>
        )}
        {extra && <p className={`text-sm font-bold mt-2 ${color}`}>{extra}</p>}
      </div>

      {nextDate && days !== null && (
        <div className="px-6 py-4 border-t border-slate-100 flex items-center gap-2 text-sm text-slate-500">
          <RiCalendarLine size={16} />
          {days === 0
            ? "Eligible today"
            : `Next eligible in ${days} day${days !== 1 ? "s" : ""} — ${new Date(nextDate).toLocaleDateString()}`}
        </div>
      )}
    </div>
  );
};

const EligibilityPage = () => {
  const { data: elig, isLoading, error, dataUpdatedAt } = useQuery({
    queryKey: ["eligibility"],
    queryFn: getEligibility,
    refetchInterval: 60000,
    refetchIntervalInBackground: false,
  });

  const lastUpdated = dataUpdatedAt
    ? new Date(dataUpdatedAt).toLocaleTimeString()
    : null;

  if (isLoading) return <LoadingSpinner fullPage />;

  // Detect missing record by checking if common fields are missing or have the "missing record" reason
  const isMissingRecord = !elig || (elig.blood?.reason?.includes("No medical record") && elig.plasma?.reason?.includes("No medical record"));

  if (error || isMissingRecord) {
    return (
      <div className="max-w-xl mx-auto text-center py-16">
        <RiDropLine size={48} className="text-slate-300 mx-auto mb-4" />
        <h2 className="text-xl font-black text-slate-600 mb-2">
          No Medical Record Found
        </h2>
        <p className="text-slate-400 mb-6">
          You need to complete your medical record before eligibility can be
          calculated.
        </p>
        <Link
          to="/medical-record"
          className="inline-flex items-center gap-2 bg-primary text-white font-bold px-6 py-3 rounded-xl hover:opacity-90 transition"
        >
          Complete Medical Record <RiArrowRightLine size={16} />
        </Link>
      </div>
    );
  }


  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-black text-slate-800">
            Donation Eligibility
          </h1>
          <p className="text-slate-400 text-sm mt-0.5">
            Calculated live from your medical record. Updates automatically over
            time.
          </p>
        </div>
        {lastUpdated && (
          <p className="text-xs text-slate-400 flex items-center gap-1 mt-1">
            <RiRefreshLine size={11} /> Updated {lastUpdated}
          </p>
        )}
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        <EligibilityCard
          title="Whole Blood"
          icon={RiDropLine}
          eligible={elig.blood?.eligible}
          reason={elig.blood?.reason}
          nextDate={elig.blood?.nextEligibleDate}
          color="text-[#b7131a]"
          bg="bg-red-50"
          border="border-[#b7131a]/30"
        />
        <EligibilityCard
          title="Plasma"
          icon={RiHeartPulseLine}
          eligible={elig.plasma?.eligible}
          reason={elig.plasma?.reason}
          nextDate={elig.plasma?.nextEligibleDate}
          extra={
            elig.plasma?.eligible
              ? `Allowed volume: ${elig.plasma.allowedVolumeML}ml`
              : null
          }
          color="text-[#8a30b0]"
          bg="bg-purple-50"
          border="border-[#8a30b0]/30"
        />
      </div>

      {/* Last donation dates */}
      {(elig.lastBloodDonationDate || elig.lastPlasmaDonationDate) && (
        <div className="bg-white rounded-xl p-4 shadow-sm border border-slate-100 flex flex-col sm:flex-row gap-4">
          {elig.lastBloodDonationDate && (
            <div className="flex items-center gap-2 text-sm text-slate-600">
              <RiTimeLine size={15} className="text-primary flex-shrink-0" />
              <span>
                Last blood donation:{" "}
                <span className="font-bold">
                  {new Date(elig.lastBloodDonationDate).toLocaleDateString()}
                </span>
              </span>
            </div>
          )}
          {elig.lastPlasmaDonationDate && (
            <div className="flex items-center gap-2 text-sm text-slate-600">
              <RiTimeLine size={15} className="text-[#8a30b0] flex-shrink-0" />
              <span>
                Last plasma donation:{" "}
                <span className="font-bold">
                  {new Date(elig.lastPlasmaDonationDate).toLocaleDateString()}
                </span>
              </span>
            </div>
          )}
        </div>
      )}

      <div className="bg-slate-50 rounded-xl p-4 text-xs text-slate-400 leading-relaxed">
        Eligibility is calculated server-side based on clinical standards. Required: age 18–65, weight ≥50kg, 56-day interval between blood donations, 7-day interval between plasma donations (max 24/year). Optional fields (hemoglobin, blood pressure, pulse, temperature, protein level) are only checked if you provided them — everything will be verified by the hospital on your donation day.
      </div>

      <Link
        to="/medical-record"
        className="inline-flex items-center gap-2 text-primary font-bold text-sm hover:underline"
      >
        Update Medical Record <RiArrowRightLine size={14} />
      </Link>
    </div>
  );
};

export default EligibilityPage;
