import { AdminRole } from "../../../../admin/src/admin/types/admin.types.js";

declare global {
  namespace Express {
    interface Request {
      requestId: string;
      user?: {
        id: string;
        role: "user" | "seller" | "admin";
        roles: string[];
        phone?: string;
        email?: string;
      };
      admin?: {
        id: string;
        role: AdminRole;
        name: string;
        email: string;
      };
    }
  }
}
export {};
