export default function EmptyState({ icon: Icon, title, message, action }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-center">
      {Icon && <Icon className="text-gray-300 mb-4" size={56} />}
      <h3 className="text-lg font-semibold text-gray-500 mb-1">{title}</h3>
      {message && <p className="text-sm text-gray-400 mb-4">{message}</p>}
      {action}
    </div>
  );
}
