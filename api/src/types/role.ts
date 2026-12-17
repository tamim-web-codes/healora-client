export const ROLES = {
  ADMIN: "admin",
  OPERATOR: "operator",
  PATIENT: "patient",
} as const

export type Role = (typeof ROLES)[keyof typeof ROLES]

export const ALL_ROLES: Role[] = [ROLES.ADMIN, ROLES.OPERATOR, ROLES.PATIENT]
