"use client";

import { useEffect, useState } from "react";
import { api, getApiErrorMessage } from "@/lib/api";
import type { Order, OrderStatus } from "@/types";
import { formatDate, formatPrice } from "@/lib/format";
import Spinner from "@/components/Spinner";

const STATUSES: OrderStatus[] = ["PENDING", "SHIPPED", "DELIVERED", "CANCELLED"];

const STATUS_STYLES: Record<OrderStatus, string> = {
  PENDING: "bg-amber-100 text-amber-800",
  SHIPPED: "bg-blue-100 text-blue-800",
  DELIVERED: "bg-emerald-100 text-emerald-800",
  CANCELLED: "bg-red-100 text-red-800",
};

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  useEffect(() => {
    api
      .get<{ orders: Order[] }>("/admin/orders")
      .then((res) => setOrders(res.data.orders))
      .catch((err) => setError(getApiErrorMessage(err, "Failed to load orders")))
      .finally(() => setLoading(false));
  }, []);

  async function handleStatusChange(orderId: string, status: OrderStatus) {
    setUpdatingId(orderId);
    try {
      const res = await api.patch<{ order: Order }>(`/admin/orders/${orderId}/status`, { status });
      setOrders((prev) => prev.map((o) => (o.id === orderId ? res.data.order : o)));
    } catch (err) {
      alert(getApiErrorMessage(err, "Failed to update order status"));
    } finally {
      setUpdatingId(null);
    }
  }

  if (loading) {
    return (
      <div className="flex justify-center py-16">
        <Spinner className="h-8 w-8" />
      </div>
    );
  }

  if (error) {
    return <div className="rounded-xl border border-red-200 bg-red-50 p-6 text-center text-red-700">{error}</div>;
  }

  if (orders.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-slate-300 bg-white p-12 text-center text-slate-500">
        No orders have been placed yet.
      </div>
    );
  }

  return (
    <div>
      <h2 className="text-lg font-semibold text-slate-900">All Orders ({orders.length})</h2>
      <div className="mt-4 space-y-4">
        {orders.map((order) => (
          <div key={order.id} className="rounded-xl border border-slate-200 bg-white p-6">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="font-mono text-sm text-slate-500">Order #{order.id.slice(-8)}</p>
                <p className="text-sm text-slate-700">
                  {order.user?.name} · {order.user?.email}
                </p>
                <p className="text-xs text-slate-400">{formatDate(order.createdAt)}</p>
              </div>

              <div className="flex items-center gap-2">
                <span className={`rounded-full px-3 py-1 text-xs font-semibold ${STATUS_STYLES[order.status]}`}>
                  {order.status}
                </span>
                <select
                  value={order.status}
                  disabled={updatingId === order.id}
                  onChange={(e) => handleStatusChange(order.id, e.target.value as OrderStatus)}
                  className="rounded-lg border border-slate-300 px-2 py-1.5 text-sm"
                >
                  {STATUSES.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>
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
    </div>
  );
}
