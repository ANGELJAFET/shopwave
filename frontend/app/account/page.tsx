"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useAuthStore } from "@/store/authStore";
import { api, getApiErrorMessage } from "@/lib/api";
import type { Order, OrderStatus } from "@/types";
import { formatDate, formatPrice } from "@/lib/format";
import Spinner from "@/components/Spinner";

const STATUS_STYLES: Record<OrderStatus, string> = {
  PENDING: "bg-amber-100 text-amber-800",
  SHIPPED: "bg-blue-100 text-blue-800",
  DELIVERED: "bg-emerald-100 text-emerald-800",
  CANCELLED: "bg-red-100 text-red-800",
};

export default function AccountPage() {
  const [mounted, setMounted] = useState(false);
  const user = useAuthStore((s) => s.user);
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => setMounted(true), []);

  useEffect(() => {
    if (!mounted || !user) return;
    setLoading(true);
    api
      .get<{ orders: Order[] }>("/orders")
      .then((res) => setOrders(res.data.orders))
      .catch((err) => setError(getApiErrorMessage(err, "Failed to load orders")))
      .finally(() => setLoading(false));
  }, [mounted, user]);

  if (!mounted) return null;

  if (!user) {
    return (
      <div className="mx-auto max-w-lg px-4 py-24 text-center">
        <h1 className="text-2xl font-bold text-slate-900">Please log in</h1>
        <p className="mt-2 text-slate-500">Log in to view your account and order history.</p>
        <Link href="/login" className="mt-6 inline-block rounded-lg bg-indigo-600 px-6 py-3 text-sm font-semibold text-white hover:bg-indigo-700">
          Log in
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
      <h1 className="text-3xl font-bold text-slate-900">My Account</h1>

      <div className="mt-6 rounded-xl border border-slate-200 bg-white p-6">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-400">Account details</h2>
        <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
          <p className="text-sm text-slate-600"><span className="font-medium text-slate-900">Name:</span> {user.name}</p>
          <p className="text-sm text-slate-600"><span className="font-medium text-slate-900">Email:</span> {user.email}</p>
          <p className="text-sm text-slate-600"><span className="font-medium text-slate-900">Role:</span> {user.role}</p>
          <p className="text-sm text-slate-600"><span className="font-medium text-slate-900">Member since:</span> {formatDate(user.createdAt)}</p>
        </div>
      </div>

      <h2 className="mt-10 text-xl font-bold text-slate-900">Order History</h2>

      {loading ? (
        <div className="flex justify-center py-16">
          <Spinner className="h-8 w-8" />
        </div>
      ) : error ? (
        <div className="mt-4 rounded-xl border border-red-200 bg-red-50 p-6 text-center text-red-700">{error}</div>
      ) : orders.length === 0 ? (
        <div className="mt-4 rounded-xl border border-dashed border-slate-300 bg-white p-12 text-center text-slate-500">
          <p className="font-medium">No orders yet</p>
          <Link href="/products" className="mt-3 inline-block text-sm font-semibold text-indigo-600 hover:text-indigo-700">
            Start shopping →
          </Link>
        </div>
      ) : (
        <div className="mt-4 space-y-4">
          {orders.map((order) => (
            <div key={order.id} className="rounded-xl border border-slate-200 bg-white p-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="font-mono text-sm text-slate-500">Order #{order.id.slice(-8)}</p>
                  <p className="text-xs text-slate-400">{formatDate(order.createdAt)}</p>
                </div>
                <span className={`rounded-full px-3 py-1 text-xs font-semibold ${STATUS_STYLES[order.status]}`}>
                  {order.status}
                </span>
              </div>

              <ul className="mt-4 divide-y divide-slate-100 border-t border-slate-100 pt-3">
                {order.items.map((item) => (
                  <li key={item.id} className="flex justify-between py-1.5 text-sm text-slate-600">
                    <span>{item.name} × {item.quantity}</span>
                    <span className="font-medium text-slate-900">{formatPrice(item.price * item.quantity)}</span>
                  </li>
                ))}
              </ul>

              <div className="mt-3 flex justify-between border-t border-slate-100 pt-3 text-sm">
                <span className="text-slate-500">
                  Shipping to {order.shippingAddress}, {order.shippingCity}, {order.shippingCountry}
                </span>
                <span className="font-bold text-slate-900">{formatPrice(order.total)}</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
