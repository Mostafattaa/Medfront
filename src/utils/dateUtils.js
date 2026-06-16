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
    timeZone: "Africa/Cairo",
    ...options
  };

  return date.toLocaleDateString("en-EG", defaultOptions);
};

export const formatTime = (dateValue, options = {}) => {
  if (!dateValue) return "";
  const date = new Date(dateValue);
  if (isNaN(date.getTime())) return "";

  return date.toLocaleTimeString("en-EG", {
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "Africa/Cairo",
    ...options
  });
};

export const formatDateTime = (dateValue) => {
  if (!dateValue) return "—";
  const date = new Date(dateValue);
  if (isNaN(date.getTime())) return "Invalid Date";

  return `${formatDate(dateValue)} ${formatTime(dateValue)}`;
};

/**
 * Returns a date string in YYYY-MM-DDTHH:MM format in local time.
 * Perfect for <input type="datetime-local" /> default values.
 */
export const toLocalISOString = (dateValue) => {
  if (!dateValue) return "";
  const date = new Date(dateValue);
  if (isNaN(date.getTime())) return "";

  const offset = date.getTimezoneOffset();
  const localDate = new Date(date.getTime() - offset * 60 * 1000);
  return localDate.toISOString().slice(0, 16);
};

