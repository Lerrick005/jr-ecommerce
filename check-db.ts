import { PrismaClient } from "@prisma/client";
const prisma = new PrismaClient();
async function check() {
  const s = await prisma.storeSettings.findUnique({ where: { id: "1" } });
  console.log("CURRENT NAME IN DB:", s?.brandName);
}
check();
