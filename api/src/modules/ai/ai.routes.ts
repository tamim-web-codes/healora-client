import { Router } from "express"

import { aiController } from "./ai.controller"

const router = Router()

router.post("/suggest", aiController.suggest)
router.post("/chat", aiController.chat)

export const aiRoutes = router
