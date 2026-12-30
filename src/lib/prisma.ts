import { PrismaClient } from "@prisma/client";

const globalForPrisma = globalThis as typeof globalThis & { enqodexPrisma?: PrismaClient };

export const prisma = globalForPrisma.enqodexPrisma ?? new PrismaClient();

if (process.env.NODE_ENV !== "production") globalForPrisma.enqodexPrisma = prisma;
