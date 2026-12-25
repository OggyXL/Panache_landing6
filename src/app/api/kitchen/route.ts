import { getBackend } from "@/server/auth";
import { handleGet, handlePut } from "@/server/kitchen-api";

export const dynamic = "force-dynamic";
export const GET = (request: Request) => handleGet(getBackend(), request);
export const PUT = (request: Request) => handlePut(getBackend(), request);
