import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { UserModel, User } from "../models/userModel";
import { validatePassword } from "../utils/passwordValidator";

const generateAccountNumber = (): string =>
  "IB" + Math.floor(1000000000 + Math.random() * 9000000000).toString();

const generateId = (): string =>
  Math.random().toString(36).substr(2, 9);

export const registerUser = async (
  fullName: string,
  email: string,
  password: string
): Promise<{ success: boolean; message: string; accountNumber?: string }> => {
  if (UserModel.findByEmail(email)) {
    return { success: false, message: "Email already registered." };
  }

  const validation = validatePassword(password);
  if (!validation.isValid) {
    return { success: false, message: validation.errors.join(" ") };
  }

  const passwordHash = await bcrypt.hash(password, 12);
  const accountNumber = generateAccountNumber();

  const newUser: User = {
    id: generateId(),
    fullName,
    email,
    accountNumber,
    passwordHash,
    createdAt: new Date(),
  };

  UserModel.create(newUser);
  return { success: true, message: "Registration successful!", accountNumber };
};

export const loginUser = async (
  email: string,
  password: string
): Promise<{ success: boolean; message: string; token?: string; user?: object }> => {
  const user = UserModel.findByEmail(email);
  if (!user) {
    return { success: false, message: "Invalid email or password." };
  }

  const isMatch = await bcrypt.compare(password, user.passwordHash);
  if (!isMatch) {
    return { success: false, message: "Invalid email or password." };
  }

  const token = jwt.sign(
    { id: user.id, email: user.email },
    process.env.JWT_SECRET || "fallback_secret",
    { expiresIn: "1h" }
  );

  return {
    success: true,
    message: "Login successful!",
    token,
    user: {
      fullName: user.fullName,
      email: user.email,
      accountNumber: user.accountNumber,
    },
  };
};