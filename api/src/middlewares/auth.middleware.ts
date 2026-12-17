import type { NextFunction, Request, Response } from "express"
import jwt from "jsonwebtoken"

import { env } from "../config/env"
import type { Role } from "../types/role"

declare global {
  namespace Express {
    interface Request {
      user?: { id: string; role: Role }
    }
  }
}

export function protect(req: Request, res: Response, next: NextFunction) {
  const token = req.header("Authorization")?.replace(/^Bearer\s+/i, "")

  if (!token) {
    return res.status(401).json({ message: "Unauthorized" })
  }

  try {
    const payload = jwt.verify(token, env.jwtSecret) as { id: string; role: Role }
    req.user = { id: payload.id, role: payload.role }
    return next()
  } catch {
    return res.status(401).json({ message: "Invalid or expired token" })
  }
}

export function allowRoles(...roles: Role[]) {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.user) {
      return res.status(401).json({ message: "Unauthorized" })
    }

    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ message: "Forbidden" })
    }

    return next()
  }
}
