// Turns an Axios error into text a person can act on
export function getErrorMessage(err, fallback = 'Something went wrong. Please try again.') {
  if (!err?.response) {
    return 'Cannot reach the server. Check your connection and that the API is running.';
  }
  return err.response.data?.message || fallback;
}

// The API returns validation problems as [{ field, message }]. Map them to { field: message }.
export function getFieldErrors(err) {
  const list = err?.response?.data?.errors;
  if (!Array.isArray(list)) return {};
  return Object.fromEntries(list.map((e) => [e.field, e.message]));
}
