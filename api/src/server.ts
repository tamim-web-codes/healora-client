import { createApp } from "./app"
import { connectDatabase } from "./config/database"
import { env } from "./config/env"

async function main() {
  await connectDatabase()

  createApp().listen(env.port, () => {
    console.log(`API running on http://localhost:${env.port}`)
  })
}

main().catch((error) => {
  console.error(error)
  process.exit(1)
})
