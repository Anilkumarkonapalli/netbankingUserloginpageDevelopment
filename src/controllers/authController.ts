import { Request, Response } from "express";
import { registerUser, loginUser } from "../services/authService";

export const register = async (req: Request, res: Response): Promise<void> => {
  const { fullName, email, password } = req.body;

  if (!fullName || !email || !password) {
    res.status(400).json({ success: false, message: "All fields are required." });
    return;
  }

  const result = await registerUser(fullName, email, password);
  res.status(result.success ? 201 : 400).json(result);
};

export const login = async (req: Request, res: Response): Promise<void> => {
  const { email, password } = req.body;

  if (!email || !password) {
    res.status(400).json({ success: false, message: "Email and password are required." });
    return;
  }

  const result = await loginUser(email, password);
  res.status(result.success ? 200 : 401).json(result);
};