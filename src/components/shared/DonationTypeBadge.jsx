export default function DonationTypeBadge({ type }) {
  if (type === "plasma") {
    return (
      <span className="inline-block px-2 py-0.5 rounded-full text-xs font-semibold bg-purple-100 text-purple-700">
        🧬 Plasma
      </span>
    );
  }
  return (
    <span className="inline-block px-2 py-0.5 rounded-full text-xs font-semibold bg-red-100 text-red-700">
      🩸 Blood
    </span>
  );
}
