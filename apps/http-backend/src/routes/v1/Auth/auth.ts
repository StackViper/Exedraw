import { Router } from "express";
import { userSchema, loginSchema } from "@repo/backend-common/schema";
import { JWT_SECRET } from "@repo/backend-common/config";
import { client } from "@repo/db/client";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";

const router: Router = Router();

router.post("/signup", async (req, res) => {
  try {
    const parsed = userSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ message: "Invalid input" });
    }

    const { username, email, password } = parsed.data;

    const existingUser = await client.user.findUnique({ where: { email } });
    if (existingUser) {
      return res.status(400).json({ message: "User already exists" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await client.user.create({
      data: { username, email, password: hashedPassword },
    
    });

    res.status(201).json({ message: "User created successfully", user });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Internal server error" });
  }
});
router.post("/signin", async (req, res) => {
  try {
    const parsed = loginSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ message: "Invalid input" });
    }

    const { email, password } = parsed.data;
    const user = await client.user.findUnique({ where: { email } });

    if (!user) {
      return res.status(404).json({
        message: "User not found, please create your account",
      });
    }

    const validPassword = await bcrypt.compare(password, user.password);
    if (!validPassword) {
      return res.status(401).json({
        message: "Incorrect credentials",
      });
    }

    const token = jwt.sign({ id: user.id }, process.env.JWT_SECRET!, {
      expiresIn: "7d",
    });

    res.status(200).json({
      message: "Login successful",
      token,
    });
  } catch (error) {
    console.error("Signin error:", error);
    res.status(500).json({ message: "Internal server error" });
  }
});
export default router;
