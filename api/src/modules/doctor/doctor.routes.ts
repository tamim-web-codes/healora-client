import { Router } from "express"

import { doctorController } from "./doctor.controller"

const router = Router()

router.get("/", doctorController.list)
router.get("/:id", doctorController.getById)
router.post("/", doctorController.create)
router.patch("/:id", doctorController.update)
router.delete("/:id", doctorController.remove)

export const doctorRoutes = router
