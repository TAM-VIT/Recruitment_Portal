import jwt from "jsonwebtoken";
import { config } from "../config";

// The login token the website keeps after sign-in. It only says who signed in; the account itself lives in the database.
export const signToken = (u: { email: string; name: string; image: string | null }) =>
  jwt.sign({ email: u.email, name: u.name, picture: u.image ?? null }, config.jwtSecret, { expiresIn: "7d" });
