import { betterAuth } from "better-auth"
import { mongodbAdapter } from "better-auth/adapters/mongodb"
import { nextCookies } from "better-auth/next-js"
import { jwt } from "better-auth/plugins"
import { MongoClient } from "mongodb"
import { z } from "zod"

import { PUBLIC_REGISTRATION_ROLES, ROLES } from "@/lib/roles"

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
          input: z.enum(PUBLIC_REGISTRATION_ROLES),
        },
      },
    },
  },
  plugins: [
    jwt({
      jwt: {
        // Include identity + role in the signed JWT so the API can authorize
        // requests without a DB lookup (Challenge 3: JWT role-based middleware).
        definePayload: ({ user }) => ({
          id: user.id,
          name: user.name,
          email: user.email,
          role: (user as { role?: string }).role ?? ROLES.PATIENT,
        }),
      },
    }),
    nextCookies(),
  ],
})

export type Auth = typeof auth
