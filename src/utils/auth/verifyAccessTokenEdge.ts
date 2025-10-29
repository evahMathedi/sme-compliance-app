import { AppJwtPayload } from "@/lib/auth/auth.types";
import { verify } from "jsonwebtoken";

export function verifyAccessTokenEdge(token: string): AppJwtPayload | null {
  const secret = process.env.JWT_SECRET!;
  try {
    const decoded = verify(token, secret);
    if (typeof decoded === "object" && decoded !== null && "sub" in decoded) {
      return decoded as AppJwtPayload;
    }
    return null;
  } catch {
    return null;
  }
}
