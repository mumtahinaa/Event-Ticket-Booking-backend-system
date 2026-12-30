import bcrypt from "bcryptjs";
import { USER_ROLE } from "../../types";
import { pool } from "../../config/db";
import { User } from "./auth.interface";
import { jwtHelper } from "../../utils/jwtHelper";
import { AppError } from "../../utils/AppError";

const validateRegistration = (body: any) => {
  const { name, email, password, role } = body || {};
  const errors: { field: string; message: string }[] = [];
  const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  if (typeof name !== "string" || name.trim().length === 0) {
    errors.push({ field: "name", message: "Name is required" });
  }

  if (typeof email !== "string" || email.trim().length === 0) {
    errors.push({ field: "email", message: "Email is required" });
  } else if (!EMAIL_REGEX.test(email.trim().toLowerCase())) {
    errors.push({ field: "email", message: "A valid email is required" });
  }

  if (typeof password !== "string" || password.trim().length === 0) {
    errors.push({ field: "password", message: "Password is required" });
  } else if (password.length < 6) {
    errors.push({
      field: "password",
      message: "Password must be at least 6 characters",
    });
  }

  if (
    role !== undefined &&
    (typeof role !== "string" ||
      !Object.values(USER_ROLE).includes(role as any))
  ) {
    errors.push({
      field: "role",
      message: "Role must be either 'attendee' or 'organizer'",
    });
  }

  if (errors.length > 0) {
    const err: any = new Error("Validation Error");
    err.errors = errors;
    return err;
  }
};

const validateLogin = (body: any) => {
  const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  const { email, password } = body || {};

  const errors: { field: string; message: string }[] = [];

  if (typeof email !== "string" || email.trim().length === 0) {
    errors.push({ field: "email", message: "Email is required" });
  } else if (!EMAIL_REGEX.test(email.trim().toLowerCase())) {
    errors.push({ field: "email", message: "A valid email is required" });
  }

  if (typeof password !== "string" || password.length === 0) {
    errors.push({ field: "password", message: "Password is required" });
  }

  if (errors.length > 0) {
    const err: any = new Error("Validation Error");
    err.errors = errors;
    return err;
  }
};

const registerIntoDb = async (payload: User) => {
  const { name, email, password, role } = payload;
  const correctName = name.trim();
  const correctEmail = email.trim().toLowerCase();
  const hashPassword = await bcrypt.hash(password, 8);

  const emailExist = await pool.query(
    `
    SELECT id FROM users WHERE email=$1
    `,
    [correctEmail],
  );
  if (emailExist.rows.length > 0) {
    throw new AppError("Email already registered", 409);
  }

  const result = await pool.query(
    `
       INSERT INTO users (name,email,password,role) VALUES ($1,$2,$3,COALESCE($4,'attendee'))  RETURNING *
    `,
    [correctName, correctEmail, hashPassword, role],
  );
  delete result.rows[0].password;
  return result.rows[0];
};

const loginINtoDB = async (payload: { email: string; password: string }) => {
  const { email, password } = payload;
  const correctEmail = email.trim().toLowerCase();

  const user = await pool.query(
    `
      SELECT * FROM users WHERE email=$1
      `,
    [correctEmail],
  );

  if (user.rowCount === 0) {
    throw new AppError("Invalid email or password", 401);
  }

  const matchPassword = await bcrypt.compare(password, user.rows[0].password);
  if (!matchPassword) {
    throw new AppError("Invalid email or password", 401);
  }
  const jwtPayload = {
    id: user.rows[0].id,
    name: user.rows[0].name,
    email: user.rows[0].email,
    role: user.rows[0].role,
  };

  const token = jwtHelper.generateToken({
    id: user.rows[0].id,
    role: user.rows[0].role,
  });

  return {
    token,
    user: {
      id: user.rows[0].id,
      name: user.rows[0].name,
      email: user.rows[0].email,
      role: user.rows[0].role,
    },
  };
};

export const authService = {
  validateRegistration,
  validateLogin,
  registerIntoDb,
  loginINtoDB,
};
