import { prisma } from "@/lib/prisma";
import { serviceBySlug, serviceCategories, services, type ServiceCategory } from "@/lib/site-data";

export async function getPublishedServices() {
  if (!process.env.DATABASE_URL) return services;

  const records = await prisma.serviceContent.findMany({
    where: { published: true },
    orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
  });

  return records.map((record) => {
    const original = serviceBySlug[record.slug];
    if (!original || !serviceCategories.some((category) => category.name === record.category)) {
      throw new Error(`Service catalog contains an unknown service or category: ${record.slug}`);
    }
    return {
      ...original,
      name: record.name,
      category: record.category as ServiceCategory,
      short: record.short,
    };
  });
}

export async function getPublishedService(slug: string) {
  return (await getPublishedServices()).find((service) => service.slug === slug);
}
