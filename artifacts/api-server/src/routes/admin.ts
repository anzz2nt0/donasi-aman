import { Router, type IRouter } from "express";
import jwt from "jsonwebtoken";
import {
  AdminLoginBody,
  AdminLoginResponse,
  VerifyAdminResponse,
} from "@workspace/api-zod";

const router: IRouter = Router();

const JWT_SECRET = process.env.SESSION_SECRET ?? "solana-donasi-secret-key";
const ADMIN_USERNAME = process.env.ADMIN_USERNAME ?? "admin";
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD ?? "admin123";

router.post("/admin/login", async (req, res): Promise<void> => {
  const parsed = AdminLoginBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const { username, password } = parsed.data;

  if (username !== ADMIN_USERNAME || password !== ADMIN_PASSWORD) {
    res.status(401).json({ error: "Invalid credentials" });
    return;
  }

  const adminInfo = { username, role: "admin" };
  const token = jwt.sign(adminInfo, JWT_SECRET, { expiresIn: "24h" });

  res.json(AdminLoginResponse.parse({ token, admin: adminInfo }));
});

router.get("/admin/verify", async (req, res): Promise<void> => {
  const authHeader = req.headers.authorization;
  if (!authHeader?.startsWith("Bearer ")) {
    res.status(401).json({ error: "Missing authorization header" });
    return;
  }

  const token = authHeader.slice(7);

  try {
    const decoded = jwt.verify(token, JWT_SECRET) as { username: string; role: string };
    res.json(VerifyAdminResponse.parse({ username: decoded.username, role: decoded.role }));
  } catch {
    res.status(401).json({ error: "Invalid or expired token" });
  }
});

export default router;
