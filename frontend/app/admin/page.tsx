"use client";

import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { formatPrice } from "@/lib/format";
import Spinner from "@/components/Spinner";

interface Stats {
  userCount: number;
  productCount: number;
  orderCount: number;
  totalRevenue: number;
}

export default function AdminOverviewPage() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get<{ stats: Stats }>("/admin/stats")
      .then((res) => setStats(res.data.stats))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="flex justify-center py-16">
        <Spinner className="h-8 w-8" />
      </div>
    );
  }

  const cards = [
    { label: "Total revenue", value: formatPrice(stats?.totalRevenue ?? 0), icon: "💰" },
    { label: "Orders", value: stats?.orderCount ?? 0, icon: "📦" },
    { label: "Products", value: stats?.productCount ?? 0, icon: "🛍️" },
    { label: "Users", value: stats?.userCount ?? 0, icon: "👤" },
  ];

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {cards.map((card) => (
        <div key={card.label} className="rounded-xl border border-slate-200 bg-white p-6">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-slate-500">{card.label}</span>
            <span className="text-2xl">{card.icon}</span>
          </div>
          <p className="mt-3 text-2xl font-bold text-slate-900">{card.value}</p>
        </div>
      ))}
    </div>
  );
}
