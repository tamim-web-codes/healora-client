import { Router } from "express"

import { appointmentController } from "./appointment.controller"

const router = Router()

router.get("/", appointmentController.list)
router.get("/:id", appointmentController.getById)
router.post("/", appointmentController.create)
router.patch("/:id", appointmentController.update)
router.post("/:id/cancel", appointmentController.cancel)

export const appointmentRoutes = router
