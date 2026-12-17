import type { RequestHandler } from "express"

export const notImplemented: RequestHandler = (req, res) => {
  res.status(501).json({
    message: `${req.method} ${req.originalUrl} is not implemented yet.`,
  })
}
