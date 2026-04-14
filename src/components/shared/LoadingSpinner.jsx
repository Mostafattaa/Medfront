export default function LoadingSpinner({ fullPage = false }) {
  const spinner = (
    <div className="flex items-center justify-center">
      <div className="w-10 h-10 border-4 border-red-200 border-t-primary rounded-full animate-spin" />
    </div>
  );
  if (fullPage) {
    return <div className="min-h-screen flex items-center justify-center bg-gray-50">{spinner}</div>;
  }
  return spinner;
}
