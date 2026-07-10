import Link from "next/link";

export default function Footer() {
  return (
    <footer className="mt-16 border-t border-slate-200 bg-slate-50">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 sm:grid-cols-3">
          <div>
            <div className="mb-2 flex items-center gap-2 text-lg font-bold text-slate-900">
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-indigo-600 text-sm text-white">S</span>
              ShopWave
            </div>
            <p className="max-w-xs text-sm text-slate-500">
              A full-stack e-commerce demo built with Next.js, Express, and Prisma — created as a
              portfolio project.
            </p>
          </div>

          <div>
            <h3 className="mb-3 text-sm font-semibold text-slate-900">Shop</h3>
            <ul className="space-y-2 text-sm text-slate-500">
              <li><Link href="/products" className="hover:text-indigo-600">All Products</Link></li>
              <li><Link href="/cart" className="hover:text-indigo-600">Cart</Link></li>
              <li><Link href="/account" className="hover:text-indigo-600">Order History</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="mb-3 text-sm font-semibold text-slate-900">About</h3>
            <ul className="space-y-2 text-sm text-slate-500">
              <li>Next.js 14 + TypeScript + Tailwind CSS</li>
              <li>Express + Prisma + SQLite REST API</li>
              <li>JWT authentication, Zustand state</li>
            </ul>
          </div>
        </div>

        <div className="mt-8 border-t border-slate-200 pt-6 text-center text-xs text-slate-400">
          Built as a portfolio project. Not a real store — no real payments are processed.
        </div>
      </div>
    </footer>
  );
}
