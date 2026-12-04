import { Router } from "express";
import jwt from "jsonwebtoken";
import { z } from "zod";
import { config, isStudentEmail } from "../config";
import { prisma } from "../prisma";
import { HttpError } from "../errors";
import { asyncHandler } from "../middleware/error";
import { profileSchema } from "../utils/validators";
import { assertSignupOpen, getConfig } from "../utils/recruitment";
import { signToken } from "../utils/token";
import { verifyGoogleCredential } from "../utils/googleAuth";

// Students sign in with their VIT Google account. There are no passwords and no emailed codes.
//  1) POST /google          checks the Google sign-in. A student who already has an account gets a token straight away.
//  2) A new student gets a short-lived signupToken, fills in phone, registration number and divisions,
//     then POST /google/signup creates the account.
const router = Router();

const SIGNUP_TTL_SECONDS = 30 * 60;

const googleSchema = z.object({ credential: z.string().min(20).max(8000) });
const googleSignupSchema = profileSchema.extend({ signupToken: z.string().min(10).max(4000) });

// ---------- POST /api/auth/google   body: { credential } ----------
router.post(
  "/google",
  asyncHandler(async (req, res) => {
    const { credential } = googleSchema.parse(req.body);
    const clientId = process.env.GOOGLE_CLIENT_ID;
    if (!clientId) throw new HttpError(503, "Google sign-in is not set up yet", "GOOGLE_NOT_CONFIGURED");

    const google = await verifyGoogleCredential(credential, clientId);

    const user = await prisma.user.findUnique({ where: { email: google.email } });
    if (user) {
      res.json({ token: signToken(user), user });
      return;
    }

    // a new student: sign-ups must be open, then they finish their details
    assertSignupOpen(await getConfig());
    const signupToken = jwt.sign(
      { purpose: "google-signup", email: google.email, name: google.name, picture: google.picture },
      config.otpSecret,
      { expiresIn: SIGNUP_TTL_SECONDS, algorithm: "HS256" }
    );
    res.json({
      needsProfile: true,
      signupToken,
      profile: { email: google.email, name: google.name, picture: google.picture },
    });
  })
);

// ---------- POST /api/auth/google/signup   body: { signupToken, name, phone, regNumber, domains[] } ----------
router.post(
  "/google/signup",
  asyncHandler(async (req, res) => {
    const { signupToken, domains, ...profile } = googleSignupSchema.parse(req.body);

    let proof: { purpose?: string; email?: string; picture?: string | null };
    try {
      proof = jwt.verify(signupToken, config.otpSecret, { algorithms: ["HS256"] }) as typeof proof;
    } catch {
      throw new HttpError(400, "Your Google sign-in expired. Please sign in with Google again.", "SIGNUP_EXPIRED");
    }
    if (proof.purpose !== "google-signup" || !proof.email || !isStudentEmail(proof.email)) {
      throw new HttpError(400, "Please sign in with Google again.", "SIGNUP_INVALID");
    }
    assertSignupOpen(await getConfig());

    // a duplicate email or registration number returns 409 DUPLICATE
    const user = await prisma.$transaction(async (tx) => {
      const created = await tx.user.create({ data: { ...profile, email: proof.email!, image: proof.picture ?? null } });
      await tx.application.createMany({
        data: domains.map((domain) => ({ userId: created.id, domain })),
      });
      return created;
    });

    const applications = await prisma.application.findMany({ where: { userId: user.id } });
    res.status(201).json({
      token: signToken(user),
      user,
      applications: applications.map((a) => ({ domain: a.domain, stage: a.stage })),
    });
  })
);

export default router;
