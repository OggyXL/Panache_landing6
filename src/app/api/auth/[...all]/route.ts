import { getBackend } from "@/server/auth";

const handler = (request: Request) => getBackend()?.auth.handler(request) ?? Response.json({ error: "Sign-in is not available" }, { status: 503 });

export { handler as GET, handler as POST };
