export const ROLES = ["admin", "editor", "viewer"]; // TODO: keep the literals
export type Role = string; // TODO: derive from ROLES
export const limits: Record<string, number> = { admin: 100, editor: 50, viewer: 10 }; // TODO: satisfies

export function isRole(value: string): boolean {
  // TODO: make this a type guard: `value is Role`
  return false;
}
