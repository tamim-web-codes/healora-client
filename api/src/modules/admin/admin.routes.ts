import { Router } from "express"

import { adminController } from "./admin.controller"

const router = Router()

router.get("/dashboard", adminController.dashboard)
router.get("/users", adminController.manageUsers)
router.get("/appointments", adminController.manageAppointments)

export const adminRoutes = router
