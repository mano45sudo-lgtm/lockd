/**
 * Seeds demo data (WIPES the local database and uploads first — dev only).
 * Run: pnpm --filter web db:seed, then sign in with demo@lockd.app or reviewer@lockd.app.
 */
import { db } from "../src/lib/db";
import { seedDemo } from "../src/lib/demo";

seedDemo()
  .then((jobs) => {
    console.log("Seeded. Sign in as demo@lockd.app (freelancer) or reviewer@lockd.app (reviewer)");
    for (const j of jobs) console.log(`  ${j.status.padEnd(10)} ${j.project.padEnd(28)} /q/${j.publicSlug}`);
  })
  .catch((e) => {
    console.error(e);
    process.exitCode = 1;
  })
  .finally(() => db.$disconnect());
