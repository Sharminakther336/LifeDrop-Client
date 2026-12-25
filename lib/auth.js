// Server-side BetterAuth setup (email + password, MongoDB, JWT for the Express API).
import { betterAuth } from "better-auth";
import { mongodbAdapter } from "better-auth/adapters/mongodb";
import { jwt } from "better-auth/plugins";
import { MongoClient } from "mongodb";

const uri = process.env.MONGODB_URI;
if (!uri) console.error("[LifeDrop] MONGODB_URI is missing — add it to .env.local. Auth will not work until it is set.");
if (!process.env.BETTER_AUTH_SECRET) console.error("[LifeDrop] BETTER_AUTH_SECRET is missing — add a long random secret to .env.local.");

// Singleton Mongo client (reused across hot reloads in development).
// A placeholder URI keeps `next build` from crashing when env is not set yet;
// real auth requests will fail clearly until MONGODB_URI is provided.
const globalForMongo = globalThis;
export const mongoClient = globalForMongo._lifedropMongo || new MongoClient(uri || "mongodb://127.0.0.1:27017/lifedrop");
if (process.env.NODE_ENV !== "production") globalForMongo._lifedropMongo = mongoClient;
const db = mongoClient.db(process.env.DB_NAME || "lifedrop");

export const auth = betterAuth({
  database: mongodbAdapter(db),
  secret: process.env.BETTER_AUTH_SECRET || "dev-only-placeholder-secret-change-me-in-env-local",
  baseURL: process.env.BETTER_AUTH_URL || process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000",
  trustedOrigins: [process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000", "http://localhost:3000"],
  emailAndPassword: { enabled: true, requireEmailVerification: false },
  user: {
    additionalFields: {
      role: { type: "string", required: false, defaultValue: "donor", input: false },
      status: { type: "string", required: false, defaultValue: "active", input: false },
      bloodGroup: { type: "string", required: false },
      district: { type: "string", required: false },
      upazila: { type: "string", required: false },
      phone: { type: "string", required: false },
    },
  },
  plugins: [
    jwt({
      jwt: {
        definePayload: ({ user }) => ({
          id: user.id, email: user.email, name: user.name, image: user.image,
          role: user.role || "donor", status: user.status || "active",
          bloodGroup: user.bloodGroup, district: user.district, upazila: user.upazila,
        }),
      },
    }),
  ],
});
