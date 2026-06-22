import { forwardRef } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import {
  getMedicalRecord,
  saveMedicalRecord,
  updateMedicalRecord,
} from "../../api/user.api";
import useAuthStore from "../../store/authStore";
import LoadingSpinner from "../../components/shared/LoadingSpinner.jsx";
import { RiSaveLine, RiCheckLine, RiInformationLine } from "react-icons/ri";
import toast from "react-hot-toast";

const BLOOD_TYPES = ["O-", "O+", "A-", "A+", "B-", "B+", "AB-", "AB+"];

const Section = ({ title, color, children }) => (
  <div className="bg-white rounded-xl shadow-sm overflow-hidden">
    <div className={`px-6 py-3 border-l-4 ${color}`}>
      <h3 className="font-black text-sm uppercase tracking-wider text-slate-600">
        {title}
      </h3>
    </div>
    <div className="p-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      {children}
    </div>
  </div>
);

const Field = ({ label, children }) => (
  <div>
    <label className="block text-xs font-bold text-slate-400 uppercase tracking-wide mb-1.5">
      {label}
    </label>
    {children}
  </div>
);

const Input = forwardRef(({ error, ...props }, ref) => (
  <input
    {...props}
    ref={ref}
    className={`w-full px-3 py-2.5 rounded-xl border ${
      error ? "border-red-400 bg-red-50" : "border-slate-200"
    } focus:border-primary outline-none text-sm transition bg-white`}
  />
));
Input.displayName = "Input";

const MedicalRecordPage = () => {
  const qc = useQueryClient();
  const { data: record, isLoading } = useQuery({
    queryKey: ["medical-record"],
    queryFn: getMedicalRecord,
    retry: false, // Don't retry 404s
  });
  // The record is now returned directly from the API helper as data or null
  const recordData = record?.data || null;
  const formattedData = recordData ? {
    ...recordData,
    dateOfBirth: recordData.dateOfBirth ? recordData.dateOfBirth.slice(0, 10) : "",
    lastBloodDonationDate: recordData.lastBloodDonationDate ? recordData.lastBloodDonationDate.slice(0, 10) : "",
    lastPlasmaDonationDate: recordData.lastPlasmaDonationDate ? recordData.lastPlasmaDonationDate.slice(0, 10) : "",
  } : {};

  // Helper: coerce empty strings to undefined so optional number fields
  // don't become NaN when left blank.
  const toNum = (v) => (v === "" || v == null ? undefined : Number(v));

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({ values: formattedData });

  const onSubmit = (d) => {
    const allowedKeys = [
      "dateOfBirth", "gender", "weight", "height", "bloodType",
      "hemoglobin", "proteinLevel", "bloodPressureSystolic",
      "bloodPressureDiastolic", "pulse", "temperature",
      "chronicDiseases"
    ];
    
    // Sanitize empty numbers (NaN) and discard uneditable backend fields (_id, createdAt, etc)
    const payload = {};
    for (const key of allowedKeys) {
      const val = d[key];
      if (val !== "" && val !== null && val !== undefined && !Number.isNaN(val)) {
        payload[key] = val;
      }
    }
    saveMut.mutate(payload);
  };

  const saveMut = useMutation({
    mutationFn: (d) =>
      recordData ? updateMedicalRecord(d) : saveMedicalRecord(d),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["medical-record"] });
      qc.invalidateQueries({ queryKey: ["eligibility"] });
      qc.invalidateQueries({ queryKey: ["user-dashboard"] });

      // Update store so redirection doesn't happen again
      useAuthStore.getState().setAuth({
        ...useAuthStore.getState(),
        hasMedicalRecord: true,
      });

      toast.success("Medical record saved");
    },
    onError: (e) => toast.error(e.response?.data?.message || "Save failed"),
  });

  if (isLoading) return <LoadingSpinner fullPage />;

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-black text-slate-800">Medical Record</h1>
        {recordData && (
          <div className="flex items-center gap-2 text-xs font-semibold text-green-600 bg-green-50 px-3 py-1.5 rounded-full">
            <RiCheckLine size={14} /> Record on file
          </div>
        )}
      </div>

      {/* Info note */}
      <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 flex items-start gap-3">
        <RiInformationLine
          size={18}
          className="text-blue-500 flex-shrink-0 mt-0.5"
        />
        <div className="text-sm text-blue-700">
          <p className="font-bold mb-1">
            Don&apos;t worry if you don&apos;t know all your values
          </p>
          <p>
            Only your date of birth, gender, weight, and blood type are
            required. All clinical measurements (hemoglobin, blood pressure,
            etc.) are optional — if you don&apos;t know them, leave them blank.{" "}
            <span className="font-semibold">
              Everything will be verified by the hospital on your donation day.
            </span>
          </p>
        </div>
      </div>

      {/* Auto-calculated eligibility */}
      {recordData && (
        <div className="grid md:grid-cols-2 gap-4">
          <div
            className={`rounded-xl p-4 border-l-4 ${recordData.bloodEligible ? "bg-green-50 border-green-400" : "bg-red-50 border-red-400"}`}
          >
            <p className="text-xs font-black uppercase tracking-wider text-slate-500 mb-1">
              Blood Eligibility
            </p>
            <p
              className={`font-bold ${recordData.bloodEligible ? "text-green-700" : "text-red-600"}`}
            >
              {recordData.bloodEligible ? "Eligible" : "Not Eligible"}
            </p>
            {recordData.bloodEligibilityReason && (
              <p className="text-xs text-slate-500 mt-1">
                {recordData.bloodEligibilityReason}
              </p>
            )}
            {recordData.nextBloodEligibleDate && (
              <p className="text-xs text-slate-400 mt-1">
                Next eligible:{" "}
                {new Date(
                  recordData.nextBloodEligibleDate,
                ).toLocaleDateString()}
              </p>
            )}
          </div>
          <div
            className={`rounded-xl p-4 border-l-4 ${recordData.plasmaEligible ? "bg-purple-50 border-purple-400" : "bg-slate-50 border-slate-300"}`}
          >
            <p className="text-xs font-black uppercase tracking-wider text-slate-500 mb-1">
              Plasma Eligibility
            </p>
            <p
              className={`font-bold ${recordData.plasmaEligible ? "text-purple-700" : "text-slate-500"}`}
            >
              {recordData.plasmaEligible
                ? `Eligible — up to ${recordData.plasmaAllowedVolumeML}ml`
                : "Not Eligible"}
            </p>
            {recordData.plasmaEligibilityReason && (
              <p className="text-xs text-slate-500 mt-1">
                {recordData.plasmaEligibilityReason}
              </p>
            )}
            {recordData.nextPlasmaEligibleDate && (
              <p className="text-xs text-slate-400 mt-1">
                Next eligible:{" "}
                {new Date(
                  recordData.nextPlasmaEligibleDate,
                ).toLocaleDateString()}
              </p>
            )}
          </div>
        </div>
      )}


      <form
        onSubmit={handleSubmit(onSubmit)}
        className="space-y-4"
      >
        <Section title="Demographics" color="border-[#0060a8]">
          <Field label="Date of Birth *">
            <Input
              type="date"
              error={errors.dateOfBirth}
              {...register("dateOfBirth", { required: "Date of birth is required" })}
            />
            {errors.dateOfBirth && (
              <p className="text-xs text-red-500 mt-1">{errors.dateOfBirth.message}</p>
            )}
          </Field>
          <Field label="Gender *">
            <select
              {...register("gender", { required: "Gender is required" })}
              className={`w-full px-3 py-2.5 rounded-xl border ${
                errors.gender ? "border-red-400 bg-red-50" : "border-slate-200"
              } focus:border-primary outline-none text-sm bg-white`}
            >
              <option value="">Select</option>
              <option value="Male">Male</option>
              <option value="Female">Female</option>
            </select>
            {errors.gender && (
              <p className="text-xs text-red-500 mt-1">{errors.gender.message}</p>
            )}
          </Field>
        </Section>

        <Section title="Biometrics" color="border-green-500">
          <Field label="Weight (kg) *">
            <Input
              type="number"
              step="0.1"
              error={errors.weight}
              {...register("weight", {
                required: "Weight is required",
                setValueAs: toNum,
              })}
            />
            {errors.weight && (
              <p className="text-xs text-red-500 mt-1">{errors.weight.message}</p>
            )}
          </Field>
          <Field label="Height (cm)">
            <Input
              type="number"
              {...register("height", { setValueAs: toNum })}
            />
          </Field>
        </Section>

        <Section title="Blood Info" color="border-[#b7131a]">
          <Field label="Blood Type *">
            <select
              {...register("bloodType", { required: "Blood type is required" })}
              className={`w-full px-3 py-2.5 rounded-xl border ${
                errors.bloodType ? "border-red-400 bg-red-50" : "border-slate-200"
              } focus:border-primary outline-none text-sm bg-white`}
            >
              <option value="">Select</option>
              {BLOOD_TYPES.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
              <option value="unknown">I don&apos;t know my blood type</option>
            </select>
            {errors.bloodType && (
              <p className="text-xs text-red-500 mt-1">{errors.bloodType.message}</p>
            )}
          </Field>
          <Field label="Hemoglobin (g/dL) — optional">
            <Input
              type="number"
              step="0.1"
              placeholder="Leave blank if unknown"
              {...register("hemoglobin", { setValueAs: toNum })}
            />
          </Field>
        </Section>

        <Section title="Plasma Info" color="border-[#8a30b0]">
          <Field label="Protein Level (g/dL) — optional">
            <Input
              type="number"
              step="0.1"
              placeholder="Leave blank if unknown"
              {...register("proteinLevel", { setValueAs: toNum })}
            />
          </Field>
        </Section>

        <Section title="Vitals — optional" color="border-orange-400">
          <Field label="Systolic BP (mmHg)">
            <Input
              type="number"
              placeholder="Leave blank if unknown"
              {...register("bloodPressureSystolic", { setValueAs: toNum })}
            />
          </Field>
          <Field label="Diastolic BP (mmHg)">
            <Input
              type="number"
              placeholder="Leave blank if unknown"
              {...register("bloodPressureDiastolic", { setValueAs: toNum })}
            />
          </Field>
          <Field label="Pulse (bpm)">
            <Input
              type="number"
              placeholder="Leave blank if unknown"
              {...register("pulse", { setValueAs: toNum })}
            />
          </Field>
          <Field label="Temperature (°C)">
            <Input
              type="number"
              step="0.1"
              placeholder="Leave blank if unknown"
              {...register("temperature", { setValueAs: toNum })}
            />
          </Field>
        </Section>

        <Section title="Medical History" color="border-slate-400">
          <div className="md:col-span-2 lg:col-span-3">
            <Field label="Chronic Diseases / Notes">
              <textarea
                {...register("chronicDiseases")}
                rows={3}
                className="w-full px-3 py-2.5 rounded-xl border border-slate-200 focus:border-primary outline-none text-sm transition resize-none"
              />
            </Field>
          </div>
        </Section>

        <Section title="Donation History" color="border-teal-500">
          <Field label="Last Blood Donation">
            <Input
              type="date"
              {...register("lastBloodDonationDate")}
            />
          </Field>
          <Field label="Last Plasma Donation">
            <Input
              type="date"
              {...register("lastPlasmaDonationDate")}
            />
          </Field>
        </Section>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={saveMut.isPending}
            className="flex items-center gap-2 bg-primary text-white font-bold px-8 py-3 rounded-xl hover:opacity-90 transition disabled:opacity-60 shadow-lg shadow-red-900/20"
          >
            <RiSaveLine size={18} />{" "}
            {saveMut.isPending ? "Saving..." : "Save Medical Record"}
          </button>
        </div>
      </form>
    </div>
  );
};

export default MedicalRecordPage;
