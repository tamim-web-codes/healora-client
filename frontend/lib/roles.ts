export const ROLES = {
  ADMIN: "admin",
  OPERATOR: "operator",
  PATIENT: "patient",
} as const

export type Role = (typeof ROLES)[keyof typeof ROLES]

export const ALL_ROLES = [ROLES.ADMIN, ROLES.OPERATOR, ROLES.PATIENT] as const
export const PUBLIC_REGISTRATION_ROLES = [ROLES.PATIENT, ROLES.OPERATOR] as const

export function isRole(value: unknown): value is Role {
  return ALL_ROLES.includes(value as Role)
}
