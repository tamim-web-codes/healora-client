import { Router } from "express"

import { paymentController } from "./payment.controller"

const router = Router()

router.get("/", paymentController.list)
router.get("/:id", paymentController.getById)
router.post("/", paymentController.create)
router.post("/:id/refund", paymentController.refund)

export const paymentRoutes = router
