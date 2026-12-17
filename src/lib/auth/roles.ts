/** Roles stored on each user. Only an admin can open the admin panel (#60). */
export const ROLES = { user: "user", admin: "admin" } as const;

export type Role = (typeof ROLES)[keyof typeof ROLES];

export function isAdmin(user: { role?: string | null } | null | undefined): boolean {
  return user?.role === ROLES.admin;
}
