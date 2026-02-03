import { auth } from "@/app/lib/auth"; // Import from absolute path or alias
import { toNextJsHandler } from "better-auth/next-js";

export const { GET, POST } = toNextJsHandler(auth);
