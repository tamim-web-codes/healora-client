import { betterAuth } from "better-auth"
import { mongodbAdapter } from "better-auth/adapters/mongodb"
import { nextCookies } from "better-auth/next-js"
import { MongoClient } from "mongodb"
import { z } from "zod"

import { ALL_ROLES, ROLES } from "@/lib/roles"



const client = new MongoClient(process.env.MONGODB_URI  as string)
const db = client.db('Healora-Health')

export const auth = betterAuth({
  database: mongodbAdapter(db, { client }),
  secret: process.env.BETTER_AUTH_SECRET,
  baseURL: process.env.BETTER_AUTH_URL,
  emailAndPassword: {
    enabled: true,
    minPasswordLength: 6,
  },
  user: {
    additionalFields: {
      role: {
        type: "string",
        required: false,
        defaultValue: ROLES.PATIENT,
        input: true,
        validator: {
          input: z.enum(ALL_ROLES),
        },
      },
    },
  },
  plugins: [nextCookies()],
})

export type Auth = typeof auth
