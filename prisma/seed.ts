import { PrismaClient } from "@prisma/client";
import { industries, services } from "../src/lib/site-data";

const prisma = new PrismaClient();

async function main() {
  for (const [index, service] of services.entries()) {
    await prisma.serviceContent.upsert({
      where: { slug: service.slug },
      create: {
        slug: service.slug,
        name: service.name,
        category: service.category,
        short: service.short,
        published: true,
        sortOrder: index,
      },
      update: {},
    });
  }

  await prisma.contentBlock.upsert({
    where: { key: "home-intro" },
    create: {
      key: "home-intro",
      label: "Homepage introduction",
      body: "We help businesses transform with AI, automation, modern websites, and innovative digital solutions.",
    },
    update: {},
  });
  await prisma.contentBlock.upsert({
    where: { key: "about-intro" },
    create: {
      key: "about-intro",
      label: "About introduction",
      body: "We help organizations explore AI, automation, and digital technology with a clear view of what matters, what is practical, and where people need to stay involved.",
    },
    update: {},
  });

  console.log(`Seeded ${services.length} services and 2 editable content blocks for ${industries.length} industries.`);
}

main()
  .catch((error: unknown) => {
    console.error("Database seed failed", error);
    process.exitCode = 1;
  })
  .finally(async () => prisma.$disconnect());
