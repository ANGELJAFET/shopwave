import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

function slugify(name: string) {
  return name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

function img(seed: string) {
  return `https://picsum.photos/seed/${seed}/600/600`;
}

async function main() {
  console.log("Seeding database...");

  // --- Users ---
  const adminPassword = await bcrypt.hash("Admin123!", 10);
  const demoPassword = await bcrypt.hash("Demo123!", 10);

  const admin = await prisma.user.upsert({
    where: { email: "admin@shopwave.dev" },
    update: {},
    create: {
      email: "admin@shopwave.dev",
      password: adminPassword,
      name: "Ava Administrator",
      role: "ADMIN",
    },
  });

  const demo = await prisma.user.upsert({
    where: { email: "demo@shopwave.dev" },
    update: {},
    create: {
      email: "demo@shopwave.dev",
      password: demoPassword,
      name: "Dana Demo",
      role: "USER",
    },
  });

  // --- Categories ---
  const categoryNames = ["Electronics", "Home & Kitchen", "Sports & Outdoors", "Books & Stationery"];
  const categories = [];
  for (const name of categoryNames) {
    const category = await prisma.category.upsert({
      where: { slug: slugify(name) },
      update: {},
      create: { name, slug: slugify(name) },
    });
    categories.push(category);
  }
  const [electronics, home, sports, books] = categories;

  // --- Products ---
  const products = [
    // Electronics
    {
      name: "Wireless Noise-Cancelling Headphones",
      description:
        "Over-ear Bluetooth headphones with active noise cancellation, 30-hour battery life, and plush memory-foam ear cushions.",
      price: 129.99,
      stock: 42,
      categoryId: electronics.id,
      slug: "headphones-anc",
    },
    {
      name: "Mechanical Keyboard, RGB",
      description:
        "Hot-swappable mechanical keyboard with per-key RGB lighting, tactile brown switches, and a durable aluminum frame.",
      price: 89.5,
      stock: 30,
      categoryId: electronics.id,
      slug: "mechanical-keyboard",
    },
    {
      name: "4K Ultra HD Monitor 27\"",
      description:
        "27-inch IPS 4K monitor with 99% sRGB color accuracy, HDR10 support, and adjustable stand for ergonomic setups.",
      price: 349.0,
      stock: 15,
      categoryId: electronics.id,
      slug: "4k-monitor-27",
    },
    {
      name: "Portable Bluetooth Speaker",
      description: "Waterproof (IPX7) portable speaker delivering rich 360-degree sound with 12 hours of playtime.",
      price: 59.99,
      stock: 60,
      categoryId: electronics.id,
      slug: "bt-speaker",
    },
    {
      name: "Smart Fitness Watch",
      description: "GPS fitness watch with heart-rate monitoring, sleep tracking, and 7-day battery life.",
      price: 149.0,
      stock: 25,
      categoryId: electronics.id,
      slug: "fitness-watch",
    },
    // Home & Kitchen
    {
      name: "Stainless Steel French Press",
      description: "12-cup double-wall insulated French press that keeps coffee hot for over an hour.",
      price: 34.95,
      stock: 50,
      categoryId: home.id,
      slug: "french-press",
    },
    {
      name: "Ceramic Non-Stick Cookware Set (10-Piece)",
      description: "PFOA-free ceramic non-stick cookware set including pots, pans, and glass lids, oven-safe to 500°F.",
      price: 189.99,
      stock: 18,
      categoryId: home.id,
      slug: "cookware-set",
    },
    {
      name: "Robot Vacuum Cleaner",
      description: "Smart robot vacuum with laser navigation, app control, and automatic charging dock.",
      price: 249.0,
      stock: 12,
      categoryId: home.id,
      slug: "robot-vacuum",
    },
    {
      name: "Aromatherapy Essential Oil Diffuser",
      description: "Ultrasonic diffuser with 7-color LED mood lighting and whisper-quiet operation.",
      price: 24.99,
      stock: 70,
      categoryId: home.id,
      slug: "oil-diffuser",
    },
    {
      name: "Memory Foam Pillow Set (2-Pack)",
      description: "Contoured cervical memory foam pillows with breathable cooling gel cover.",
      price: 44.5,
      stock: 40,
      categoryId: home.id,
      slug: "memory-foam-pillow",
    },
    // Sports & Outdoors
    {
      name: "Yoga Mat with Alignment Lines",
      description: "Extra-thick 6mm non-slip yoga mat with printed alignment guides and carrying strap.",
      price: 29.99,
      stock: 65,
      categoryId: sports.id,
      slug: "yoga-mat",
    },
    {
      name: "Adjustable Dumbbell Set",
      description: "Space-saving adjustable dumbbells, 5-52.5 lbs per hand, replaces 15 sets of weights.",
      price: 299.0,
      stock: 10,
      categoryId: sports.id,
      slug: "dumbbell-set",
    },
    {
      name: "Insulated Stainless Steel Water Bottle",
      description: "32oz double-wall vacuum-insulated bottle that keeps drinks cold for 24 hours or hot for 12.",
      price: 22.0,
      stock: 90,
      categoryId: sports.id,
      slug: "water-bottle",
    },
    {
      name: "2-Person Camping Tent",
      description: "Lightweight waterproof camping tent with quick-pitch setup and mesh ventilation panels.",
      price: 119.99,
      stock: 20,
      categoryId: sports.id,
      slug: "camping-tent",
    },
    // Books & Stationery
    {
      name: "Leather-Bound Journal",
      description: "Hand-crafted leather journal with 240 pages of thick, acid-free paper — perfect for daily writing.",
      price: 19.99,
      stock: 80,
      categoryId: books.id,
      slug: "leather-journal",
    },
    {
      name: "Premium Fountain Pen Set",
      description: "Set of 3 fountain pens with fine nibs, includes ink cartridges and a gift case.",
      price: 39.0,
      stock: 35,
      categoryId: books.id,
      slug: "fountain-pen-set",
    },
  ];

  for (const p of products) {
    const { slug, ...data } = p;
    await prisma.product.upsert({
      where: { id: `seed-${slug}` },
      update: { ...data, imageUrl: img(slug) },
      create: { id: `seed-${slug}`, ...data, imageUrl: img(slug) },
    });
  }

  console.log(`Seeded users: ${admin.email}, ${demo.email}`);
  console.log(`Seeded ${categories.length} categories and ${products.length} products.`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
