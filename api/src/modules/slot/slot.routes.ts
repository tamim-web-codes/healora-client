import { Router } from "express"

import { slotController } from "./slot.controller"

const router = Router()

router.get("/", slotController.list)
router.get("/:id", slotController.getById)
router.post("/", slotController.create)
router.patch("/:id", slotController.update)
router.delete("/:id", slotController.remove)

export const slotRoutes = router
