import { toNextJsHandler } from "better-auth/next-js";
import { getAuth } from "@/lib/auth";

const handler = toNextJsHandler({
  handler: async (request: Request) => (await getAuth()).handler(request),
});

export const { GET, POST, PATCH, PUT, DELETE } = handler;
