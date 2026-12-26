import bcrypt from "bcryptjs";

import { pool } from "../../config/db";
import { User } from "./auth.interface";
import { jwtHelper } from "../../utils/jwtHelper";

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
    const err: any = new Error("Email already registered");
    err.statusCode = 409;
    throw err;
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

  const user = await pool.query(
    `
      SELECT * FROM users WHERE email=$1
      `,
    [email],
  );

  if (user.rowCount === 0) {
    const err: any = new Error("invalid email or password");
    err.statuscode = 401;
    throw err;
  }

  const matchPassword = await bcrypt.compare(password, user.rows[0].password);
  if (!matchPassword) {
    const err: any = new Error("invalid email or password");
    err.statuscode = 401;
    throw err;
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
  registerIntoDb,
  loginINtoDB,
};
