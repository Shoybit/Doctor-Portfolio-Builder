import { betterAuth } from "better-auth";
import { mongodbAdapter } from "better-auth/adapters/mongodb";
import { nextCookies } from "better-auth/next-js";
import { headers } from "next/headers";
import { NextResponse } from "next/server";
import type { Db, MongoClient } from "mongodb";
import { connectDB } from "@/lib/db";

async function createAuth() {
  const mongoose = await connectDB();
  if (!mongoose.connection.db) {
    throw new Error("MongoDB connection is not ready for Better Auth.");
  }

  const client = mongoose.connection.getClient() as unknown as MongoClient;
  const db = mongoose.connection.db as unknown as Db;

  const origins = [process.env.BETTER_AUTH_URL, process.env.NEXT_PUBLIC_APP_URL].filter(
    (value): value is string => Boolean(value),
  );

  return betterAuth({
    secret: process.env.BETTER_AUTH_SECRET,
    baseURL: process.env.BETTER_AUTH_URL ?? process.env.NEXT_PUBLIC_APP_URL,
    database: mongodbAdapter(db, {
      client,
      // Atlas M0/free clusters do not support multi-document transactions.
      transaction: false,
    }),
    socialProviders: {
      google: {
        clientId: process.env.GOOGLE_CLIENT_ID ?? "",
        clientSecret: process.env.GOOGLE_CLIENT_SECRET ?? "",
      },
    },
    trustedOrigins: [...new Set(origins)],
    plugins: [nextCookies()],
  });
}

type AuthInstance = Awaited<ReturnType<typeof createAuth>>;

let authPromise: Promise<AuthInstance> | null = null;

/** Lazily initializes Better Auth on top of the cached Mongoose Atlas connection. */
export async function getAuth(): Promise<AuthInstance> {
  if (!authPromise) {
    authPromise = createAuth().catch((error) => {
      authPromise = null;
      throw error;
    });
  }
  return authPromise;
}

export async function getServerSession() {
  try {
    const auth = await getAuth();
    return await auth.api.getSession({ headers: await headers() });
  } catch {
    // Unconfigured auth/DB (e.g. first local run) degrades to a signed-out gate.
    return null;
  }
}

type Session = NonNullable<Awaited<ReturnType<typeof getServerSession>>>;

export interface AuthenticatedResult {
  session: Session;
  response: null;
}

export interface UnauthenticatedResult {
  session: null;
  response: NextResponse<{ error: string }>;
}

/**
 * Ownership guard entry point for every site/upload route handler.
 * Returns a ready-to-return 401 Response when no valid session is present.
 */
export async function requireSession(req: Request): Promise<AuthenticatedResult | UnauthenticatedResult> {
  try {
    const auth = await getAuth();
    const session = await auth.api.getSession({ headers: req.headers });
    if (!session) {
      return {
        session: null,
        response: NextResponse.json({ error: "Authentication required" }, { status: 401 }),
      };
    }
    return { session, response: null };
  } catch {
    return {
      session: null,
      response: NextResponse.json({ error: "Authentication unavailable" }, { status: 401 }),
    };
  }
}
