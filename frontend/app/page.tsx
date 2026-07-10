import Link from "next/link";
import { api } from "@/lib/api";
import type { Category, ProductListResponse } from "@/types";
import ProductCard from "@/components/ProductCard";

async function getFeaturedProducts() {
  try {
    const res = await api.get<ProductListResponse>("/products", { params: { limit: 8, sort: "newest" } });
    return res.data.products;
  } catch {
    return [];
  }
}

async function getCategories() {
  try {
    const res = await api.get<{ categories: Category[] }>("/categories");
    return res.data.categories;
  } catch {
    return [];
  }
}

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [products, categories] = await Promise.all([getFeaturedProducts(), getCategories()]);

  return (
    <div>
      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-br from-indigo-700 via-indigo-600 to-purple-700 text-white">
        <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8 lg:py-28">
          <div className="max-w-2xl">
            <span className="inline-block rounded-full bg-white/15 px-3 py-1 text-sm font-medium">
              Portfolio project — full-stack demo
            </span>
            <h1 className="mt-4 text-4xl font-extrabold tracking-tight sm:text-5xl lg:text-6xl">
              Everyday essentials,
              <br /> delivered with ShopWave.
            </h1>
            <p className="mt-6 max-w-xl text-lg text-indigo-100">
              A modern shopping experience built with Next.js and a real Express + Prisma API —
              browse products, manage a cart, and check out with simulated payments.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                href="/products"
                className="rounded-lg bg-white px-6 py-3 text-sm font-semibold text-indigo-700 shadow-sm transition hover:bg-indigo-50"
              >
                Shop all products
              </Link>
              <Link
                href="/register"
                className="rounded-lg border border-white/40 px-6 py-3 text-sm font-semibold text-white transition hover:bg-white/10"
              >
                Create an account
              </Link>
            </div>
          </div>
        </div>
        <div className="pointer-events-none absolute -right-24 -top-24 h-96 w-96 rounded-full bg-white/10 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-32 left-1/3 h-96 w-96 rounded-full bg-purple-400/20 blur-3xl" />
      </section>

      {/* Categories */}
      {categories.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
          <h2 className="text-2xl font-bold text-slate-900">Shop by category</h2>
          <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
            {categories.map((cat) => (
              <Link
                key={cat.id}
                href={`/products?category=${cat.slug}`}
                className="group flex flex-col items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white p-6 text-center shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
              >
                <span className="text-3xl">{categoryEmoji(cat.slug)}</span>
                <span className="font-semibold text-slate-800 group-hover:text-indigo-600">{cat.name}</span>
                {cat._count && (
                  <span className="text-xs text-slate-400">{cat._count.products} products</span>
                )}
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Featured products */}
      <section className="mx-auto max-w-7xl px-4 pb-20 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-bold text-slate-900">Featured products</h2>
          <Link href="/products" className="text-sm font-semibold text-indigo-600 hover:text-indigo-700">
            View all →
          </Link>
        </div>

        {products.length === 0 ? (
          <div className="mt-8 rounded-xl border border-dashed border-slate-300 bg-white p-12 text-center text-slate-500">
            <p className="font-medium">No products to show right now.</p>
            <p className="mt-1 text-sm">
              Make sure the backend API is running and seeded (see the project README).
            </p>
          </div>
        ) : (
          <div className="mt-8 grid grid-cols-2 gap-5 sm:grid-cols-3 lg:grid-cols-4">
            {products.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

function categoryEmoji(slug: string) {
  if (slug.includes("electronics")) return "🔌";
  if (slug.includes("home")) return "🏠";
  if (slug.includes("sports")) return "🏋️";
  if (slug.includes("book")) return "📚";
  return "🛍️";
}
