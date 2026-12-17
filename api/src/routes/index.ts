import { Router } from "express"

import { adminRoutes } from "../modules/admin/admin.routes"
import { aiRoutes } from "../modules/ai/ai.routes"
import { analyticsRoutes } from "../modules/analytics/analytics.routes"
import { appointmentRoutes } from "../modules/appointment/appointment.routes"
import { authRoutes } from "../modules/auth/auth.routes"
import { doctorRoutes } from "../modules/doctor/doctor.routes"
import { paymentRoutes } from "../modules/payment/payment.routes"
import { slotRoutes } from "../modules/slot/slot.routes"
import { userRoutes } from "../modules/user/user.routes"

const router = Router()

router.use("/auth", authRoutes)
router.use("/users", userRoutes)
router.use("/doctors", doctorRoutes)
router.use("/slots", slotRoutes)
router.use("/appointments", appointmentRoutes)
router.use("/admin", adminRoutes)
router.use("/payments", paymentRoutes)
router.use("/ai", aiRoutes)
router.use("/analytics", analyticsRoutes)

export default router
