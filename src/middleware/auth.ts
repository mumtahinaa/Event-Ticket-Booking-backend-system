import { Request, Response, NextFunction } from "express";
import jwt, { decode, type JwtPayload } from "jsonwebtoken";
import { Role } from "../types";
import { jwtHelper } from "../utils/jwtHelper";

const auth = (...roles: Role[]) => {
  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      const tokenHeader = req.headers.authorization;

      if (!tokenHeader) {
        return res.status(401).json({
          succcess: false,
          message: "Token is required",
        });
      }

      const token = tokenHeader.startsWith("Bearer ")
        ? tokenHeader.slice(7).trim()
        : tokenHeader.trim();

      const decoded = jwtHelper.verifyToken(token) as JwtPayload;

      if (roles.length && !roles.includes(decoded.role)) {
        return res.status(403).json({
          success: false,
          message: "Unauthorized Access.",
        });
      }

      req.user = decoded;

      next();
    } catch {
      return res.status(401).json({
        success: false,
        message: "Invalid or expired token",
      });
    }
  };
};

export default auth;
