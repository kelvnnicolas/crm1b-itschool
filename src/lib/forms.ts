export const text = (form: FormData, field: string) =>
  String(form.get(field) ?? "").trim();
export function isUuid(id: string) {
  return /^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i.test(id);
}
export function entityType(value: string) {
  return value === "lead" || value === "contact" ? value : null;
}
export function taskStatus(value: string) {
  return value === "completed" || value === "cancelled" || value === "pending"
    ? value
    : null;
}
