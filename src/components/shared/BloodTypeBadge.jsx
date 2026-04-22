const COLORS = {
  "O-":  { bg: "#b71c1c", text: "#fff" },
  "O+":  { bg: "#e53935", text: "#fff" },
  "A-":  { bg: "#e64a19", text: "#fff" },
  "A+":  { bg: "#f4511e", text: "#fff" },
  "B-":  { bg: "#6a1b9a", text: "#fff" },
  "B+":  { bg: "#7b1fa2", text: "#fff" },
  "AB-": { bg: "#1565c0", text: "#fff" },
  "AB+": { bg: "#0d47a1", text: "#fff" },
};

export default function BloodTypeBadge({ type, size = "sm" }) {
  const c = COLORS[type] || { bg: "#757575", text: "#fff" };
  const padding = size === "lg" ? "px-4 py-2 text-base" : "px-2 py-0.5 text-xs";
  const label = type === "unknown" ? "Unknown" : type;
  return (
    <span
      className={`inline-block rounded-full font-semibold ${padding}`}
      style={{ backgroundColor: c.bg, color: c.text }}
    >
      {label}
    </span>
  );
}
