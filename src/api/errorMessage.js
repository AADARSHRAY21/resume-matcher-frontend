export default function errorMessage(err, fallback) {
  if (!err.response) return "Cannot reach the server. Please try again.";
  const data = err.response.data;
  if (typeof data === "string" && data) return data;
  return data?.message || data?.error || fallback;
}