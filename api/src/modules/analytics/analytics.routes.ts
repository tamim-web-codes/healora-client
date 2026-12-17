import { Router } from "express"

import { analyticsController } from "./analytics.controller"

const router = Router()

router.get("/overview", analyticsController.overview)
router.get("/appointments", analyticsController.appointments)
router.get("/revenue", analyticsController.revenue)

export const analyticsRoutes = router
