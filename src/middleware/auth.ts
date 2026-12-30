import { Request, Response, NextFunction } from "express";
import { type JwtPayload } from "jsonwebtoken";
import { Role } from "../types";
import { jwtHelper } from "../utils/jwtHelper";
import { AppError } from "../utils/AppError";

const auth = (...roles: Role[]) => {
  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      const tokenHeader = req.headers.authorization;

      if (!tokenHeader) {
        throw new AppError("Token is required", 401);
      }

      const token = tokenHeader.startsWith("Bearer ")
        ? tokenHeader.slice(7).trim()
        : tokenHeader.trim();

      const decoded = jwtHelper.verifyToken(token) as JwtPayload;

      if (roles.length && !roles.includes(decoded.role)) {
        throw new AppError("Unauthorized Access.", 403);
      }

      req.user = decoded;

      next();
    } catch (error) {
      if (error instanceof AppError) {
        return next(error);
      }
      return next(new AppError("Invalid or expired token", 401));
    }
  };
};

export default auth;
