
import { betterAuth } from "better-auth";
import { mongodbAdapter } from "better-auth/adapters/mongodb";
import { jwt } from "better-auth/plugins";
import { MongoClient } from "mongodb";

const uri = process.env.MONGODB_URI;
const secret = process.env.BETTER_AUTH_SECRET;

if (!uri) {
  throw new Error("[LifeDrop] MONGODB_URI is missing");
}

if (!secret) {
  throw new Error("[LifeDrop] BETTER_AUTH_SECRET is missing");
}

// Reuse MongoDB client in serverless environments
const globalForMongo = globalThis;

const mongoClient =
  globalForMongo._lifedropMongo ||
  new MongoClient(uri, {
    maxPoolSize: 10,
    serverSelectionTimeoutMS: 15000,
  });

globalForMongo._lifedropMongo = mongoClient;

// Establish and reuse MongoDB connection
const connectPromise =
  globalForMongo._lifedropMongoPromise ||
  mongoClient.connect().catch((error) => {
    globalForMongo._lifedropMongoPromise = null;
    throw error;
  });

globalForMongo._lifedropMongoPromise = connectPromise;

// Wait for MongoDB connection before initializing auth
await connectPromise;

console.log("[LifeDrop] MongoDB connected successfully");

const db = mongoClient.db(
  process.env.DB_NAME || "lifedrop"
);

export const auth = betterAuth({
  database: mongodbAdapter(db, {
    client: mongoClient,
  }),

  secret,

  baseURL:
    process.env.BETTER_AUTH_URL ||
    process.env.NEXT_PUBLIC_APP_URL ||
    "http://localhost:3000",

  trustedOrigins: [
    process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000",
    "http://localhost:3000",
  ],

  emailAndPassword: {
    enabled: true,
    requireEmailVerification: false,
  },

  user: {
    additionalFields: {
      role: {
        type: "string",
        required: false,
        defaultValue: "donor",
        input: false,
      },
      status: {
        type: "string",
        required: false,
        defaultValue: "active",
        input: false,
      },
      bloodGroup: {
        type: "string",
        required: false,
      },
      district: {
        type: "string",
        required: false,
      },
      upazila: {
        type: "string",
        required: false,
      },
      phone: {
        type: "string",
        required: false,
      },
    },
  },

  plugins: [
    jwt({
      jwt: {
        definePayload: ({ user }) => ({
          id: user.id,
          email: user.email,
          name: user.name,
          image: user.image,
          role: user.role || "donor",
          status: user.status || "active",
          bloodGroup: user.bloodGroup,
          district: user.district,
          upazila: user.upazila,
        }),
      },
    }),
  ],
});
