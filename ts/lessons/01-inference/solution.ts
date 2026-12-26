export const ROLES = ["admin", "editor", "viewer"] as const;
export type Role = (typeof ROLES)[number];
export const limits = { admin: 100, editor: 50, viewer: 10 } satisfies Record<Role, number>;

export function isRole(value: string): value is Role {
  return (ROLES as readonly string[]).includes(value);
}
