/**
 * Safely formats a date string or object.
 * Returns a fallback string if the date is invalid or missing.
 */
export const formatDate = (dateValue, options = {}) => {
  if (!dateValue) return "—";
  
  const date = new Date(dateValue);
  if (isNaN(date.getTime())) return "Invalid Date";

  const defaultOptions = {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
    ...options
  };

  return date.toLocaleDateString("en-EG", defaultOptions);
};

export const formatTime = (dateValue) => {
  if (!dateValue) return "";
  const date = new Date(dateValue);
  if (isNaN(date.getTime())) return "";

  return date.toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  });
};

export const formatDateTime = (dateValue) => {
  if (!dateValue) return "—";
  const date = new Date(dateValue);
  if (isNaN(date.getTime())) return "Invalid Date";

  return `${formatDate(dateValue)} ${formatTime(dateValue)}`;
};
