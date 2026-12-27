import type { Request, Response } from "express";
import { authService } from "./auth.service";

// Registration Controller
const registration = async (req: Request, res: Response) => {
  try {
    const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const { name, email, password, role } = req.body;
    const correctName = name.trim();
    const correctEmail = email.trim().toLowerCase();

    if (
      typeof correctName !== "string" ||
      correctName.length === 0 ||
      typeof correctEmail !== "string" ||
      correctEmail.length === 0 ||
      typeof password !== "string" ||
      password.length === 0
    ) {
      return res.status(400).json({
        success: false,
        message: "Validation failure",
      });
    }

    if (!EMAIL_REGEX.test(correctEmail)) {
      return res.status(400).json({
        success: false,
        message: "Validation failure",
      });
    }

    const result = await authService.registerIntoDb(req.body);

    return res.status(201).json({
      success: true,
      message: "User registered successfully",
      data: result,
    });
  } catch (error: any) {
    return res.status(error?.statusCode || 500).json({
      success: false,
      message: error?.message || "Internal Server Error",
      // error: error,
    });
  }
};

// Login Controller
const login = async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body;

    if (
      typeof email !== "string" ||
      email.trim().length === 0 ||
      typeof password !== "string" ||
      password.length === 0
    ) {
      return res.status(400).json({
        success: false,
        message: "Validation failure",
      });
    }

    const result = await authService.loginINtoDB(req.body);

    return res.status(201).json({
      success: true,
      message: "Login successful",
      data: result,
    });
  } catch (error: any) {
    return res.status(error?.statuscode || 500).json({
      success: false,
      message: error?.message || "Internal Server Error",
    });
  }
};

export const authController = {
  registration,
  login,
};
