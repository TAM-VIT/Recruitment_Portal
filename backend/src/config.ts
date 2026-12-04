import "dotenv/config";

function required(name: string): string {
  const v = process.env[name];
  if (!v) throw new Error(`Missing env variable: ${name}`);
  return v;
}

// test-only helpers (e.g. setting a stage without the admin backend). Never on in production
const testTools = process.env.ENABLE_TEST_TOOLS === "true" && process.env.NODE_ENV !== "production";

export const config = {
  port: Number(process.env.PORT ?? 5000),
  jwtSecret: required("JWT_SECRET"),
  // signs the short-lived "finish your sign-up" token a new student gets after Google sign-in (use a different value from JWT_SECRET)
  otpSecret: required("OTP_SECRET"),
  // a bare host is treated as https://, and a bare Render service name (no dot, as render.yaml's
  // fromService passes it) gets .onrender.com
  corsOrigin: (process.env.CORS_ORIGIN ?? "http://localhost:3000")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean)
    .map((s) => (s.includes("://") ? s : `https://${s.includes(".") ? s : `${s}.onrender.com`}`)),
  testTools,
};

// Only VIT student emails can sign up or log in
export const STUDENT_EMAIL_DOMAIN = "vitstudent.ac.in";

export const isStudentEmail = (email: string) => email.toLowerCase().endsWith(`@${STUDENT_EMAIL_DOMAIN}`);