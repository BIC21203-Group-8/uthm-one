import { PrismaClient } from "../generated/prisma";
import { seedRegistrationCatalog } from "./registration-catalog";

const db = new PrismaClient();
try {
  await seedRegistrationCatalog(db);
  console.log("Registration catalogue seeded without clearing existing data.");
} finally {
  await db.$disconnect();
}
