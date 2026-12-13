import { createPrismaClient } from "../src/server/prisma-client";
import { seedRegistrationCatalog } from "./registration-catalog";

const db = createPrismaClient();
try {
  await seedRegistrationCatalog(db);
  console.log("Registration catalogue seeded without clearing existing data.");
} finally {
  await db.$disconnect();
}
