// [{ field, message }] from the API → { company: "…", "contact.email": "…" }
export const toFieldErrors = (errors = []) =>
  Object.fromEntries(errors.map((e) => [e.field, e.message]));
