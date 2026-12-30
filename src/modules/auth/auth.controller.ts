import type { NextFunction, Request, Response } from "express";
import { authService } from "./auth.service";

const registration = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const validationError = authService.validateRegistration(req.body);

    if (validationError) {
      return res.status(400).json({
        success: false,
        message: "Validation Error",
        errors: validationError.errors,
      });
    }

    const result = await authService.registerIntoDb(req.body);

    return res.status(201).json({
      success: true,
      message: "User registered successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

const login = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const validationError = authService.validateLogin(req.body);

    if (validationError) {
      return res.status(400).json({
        success: false,
        message: "Validation Error",
        errors: validationError.errors,
      });
    }

    const result = await authService.loginINtoDB(req.body);

    return res.status(200).json({
      success: true,
      message: "Login successful",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

export const authController = {
  registration,
  login,
};
