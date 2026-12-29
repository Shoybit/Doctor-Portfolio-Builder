"use client";

import { createAuthClient } from "better-auth/react";

/** Same-origin client; works across localhost, Vercel previews and production. */
export const authClient = createAuthClient();

export const { useSession, signIn, signOut } = authClient;
