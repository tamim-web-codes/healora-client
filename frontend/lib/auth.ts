
import { betterAuth } from "better-auth"
import { mongodbAdapter } from "better-auth/adapters/mongodb"
import { nextCookies } from "better-auth/next-js"
import { jwt } from "better-auth/plugins"
import { MongoClient, type MongoClientOptions } from "mongodb"
import { z } from "zod"

import { PUBLIC_REGISTRATION_ROLES, ROLES } from "@/lib/roles"

const mongoOptions: MongoClientOptions = {
  maxPoolSize: 10,
  minPoolSize: 0,
  maxIdleTimeMS: 10_000,
  serverSelectionTimeoutMS: 10_000,
  connectTimeoutMS: 10_000,
  socketTimeoutMS: 45_000,
}

function createAuth(uri: string) {
  const client = new MongoClient(uri, mongoOptions)
  const db = client.db("Healora-Health")

  const auth = betterAuth({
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
    socialProviders:{
      google:{
      clientId: process.env.GOOGLE_CLIENT_ID as string,
      clientSecret:process.env.GOOGLE_SECRET_KEY as string
      },
    },

    plugins: [
      jwt({
        jwt: {
          definePayload: ({ user }) => ({
            id: user.id,
            name: user.name,
            email: user.email,
            role:
              (user as { role?: string }).role ?? ROLES.PATIENT,
          }),
        },
      }),
      nextCookies(),
    ],
  })

  return { client, auth }
}

type AuthBundle = ReturnType<typeof createAuth>
type AuthInstance = AuthBundle["auth"]

const globalForAuth = globalThis as typeof globalThis & {
  _authBundle?: AuthBundle
}

function isClientOpen(client: MongoClient): boolean {
  const { s, topology } = client as unknown as {
    s?: { hasBeenClosed?: boolean }
    topology?: { s?: { state?: string } }
  }

  const state = topology?.s?.state

  return (
    !s?.hasBeenClosed &&
    state !== "closed" &&
    state !== "closing"
  )
}

function getAuth(): AuthInstance {
  const cached = globalForAuth._authBundle

  if (cached && isClientOpen(cached.client)) {
    return cached.auth
  }

  const uri = process.env.MONGODB_URI

  if (!uri) {
    throw new Error("MONGODB_URI environment variable is not set")
  }

  const bundle = createAuth(uri)

  bundle.client.once("topologyClosed", () => {
    if (globalForAuth._authBundle?.client === bundle.client) {
      globalForAuth._authBundle = undefined
    }
  })

  globalForAuth._authBundle = bundle

  return bundle.auth
}

export const auth = new Proxy({} as AuthInstance, {
  get(_target, prop) {
    const instance = getAuth()
    const value = Reflect.get(instance, prop, instance)

    return typeof value === "function"
      ? value.bind(instance)
      : value
  },

  has(_target, prop) {
    return prop in getAuth()
  },
})

export type Auth = AuthInstance
