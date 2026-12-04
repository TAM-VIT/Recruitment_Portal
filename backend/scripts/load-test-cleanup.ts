import "dotenv/config";
import { PrismaClient } from "@prisma/client";

// Removes the fake users made by scripts/load-test.js (emails that start with "loadtest.student"), together with
// their applications, answers and slot bookings, then corrects each slot's booked count.
// It only touches those fake users, so it is safe to run, but it uses the DATABASE_URL in your .env:
//   npx tsx scripts/load-test-cleanup.ts          shows what it would remove
//   npx tsx scripts/load-test-cleanup.ts --yes    removes it
const prisma = new PrismaClient();
const PREFIX = "loadtest.student";

async function main() {
  const db = (process.env.DATABASE_URL ?? "").replace(/\/\/[^@]*@/, "//<hidden>@").replace(/\?.*/, "");
  console.log(`Database: ${db}`);
  const users = await prisma.user.findMany({ where: { email: { startsWith: PREFIX } }, select: { id: true } });
  console.log(`Fake load-test users found: ${users.length}`);
  if (process.argv[2] !== "--yes") {
    console.log("Run again with --yes to remove them.");
    return;
  }
  if (users.length) {
    const ids = users.map((u) => u.id);
    const apps = await prisma.application.findMany({ where: { userId: { in: ids } }, select: { id: true } });
    const appIds = apps.map((a) => a.id);
    await prisma.slotBooking.deleteMany({ where: { applicationId: { in: appIds } } });
    await prisma.emailLog.deleteMany({ where: { applicationId: { in: appIds } } });
    await prisma.answer.deleteMany({ where: { userId: { in: ids } } });
    await prisma.application.deleteMany({ where: { userId: { in: ids } } });
    const res = await prisma.user.deleteMany({ where: { id: { in: ids } } });
    console.log(`Removed ${res.count} users and everything that belonged to them.`);
  }
  // keep each slot's booked count in step with the bookings that remain
  const bookings = await prisma.slotBooking.findMany({ select: { slotId: true } });
  const counts = new Map<string, number>();
  for (const b of bookings) counts.set(b.slotId, (counts.get(b.slotId) ?? 0) + 1);
  const slots = await prisma.slot.findMany({ select: { id: true, bookedCount: true } });
  let fixed = 0;
  for (const s of slots) {
    const real = counts.get(s.id) ?? 0;
    if (s.bookedCount !== real) {
      await prisma.slot.update({ where: { id: s.id }, data: { bookedCount: real } });
      fixed++;
    }
  }
  console.log(`Slot booked counts corrected: ${fixed}`);
}

main()
  .catch((e) => { console.error(e.message); process.exitCode = 1; })
  .finally(() => prisma.$disconnect());
