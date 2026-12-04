import { Router } from "express";
import { Stage } from "@prisma/client";
import { z } from "zod";
import { isStudentEmail } from "../config";
import { HttpError } from "../errors";
import { signToken } from "../utils/token";
import { profileSchema } from "../utils/validators";
import { prisma } from "../prisma";
import { asyncHandler } from "../middleware/error";
import { requireUser } from "../middleware/auth";
import { domainEnum } from "../utils/validators";
import { getApplication } from "../utils/recruitment";

// Test-only helpers. Mounted only when ENABLE_TEST_TOOLS=true and NODE_ENV isn't production
// (see app.ts). They stand in for the admin backend while it's being built.
const router = Router();
// POST /api/test/signup   body: { email, name, phone, regNumber, domains[] }
// Creates a student WITHOUT Google sign-in, for load tests and local trials. Not behind a login on purpose.
router.post(
  "/signup",
  asyncHandler(async (req, res) => {
    const { email, domains, ...profile } = profileSchema
      .extend({ email: z.string().trim().toLowerCase().email() })
      .parse(req.body);
    if (!isStudentEmail(email)) throw new HttpError(403, "Please use a @vitstudent.ac.in email", "EMAIL_NOT_ALLOWED");
    const user = await prisma.$transaction(async (tx) => {
      const created = await tx.user.create({ data: { ...profile, email } });
      await tx.application.createMany({ data: domains.map((domain) => ({ userId: created.id, domain })) });
      return created;
    });
    res.status(201).json({ token: signToken(user), user });
  })
);

router.use(...requireUser);

// POST /api/test/stage   body: { domain, stage } -> set the signed-in student's stage for one domain
// e.g. SHORTLISTED to try slot booking, or SELECTED / REJECTED to see the result on the status page
router.post(
  "/stage",
  asyncHandler(async (req, res) => {
    const { domain, stage } = z.object({ domain: domainEnum, stage: z.nativeEnum(Stage) }).parse(req.body);
    const app = await getApplication(req.user!.id, domain);
    await prisma.application.update({ where: { id: app.id }, data: { stage } });
    res.json({ domain, stage });
  })
);

export default router;
