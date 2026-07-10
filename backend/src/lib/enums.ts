// SQLite has no native enum support, so Role and OrderStatus are plain
// strings in the database (see prisma/schema.prisma) and validated here at
// the application layer instead.

export const ROLES = ["USER", "ADMIN"] as const;
export type Role = (typeof ROLES)[number];

export const ORDER_STATUSES = ["PENDING", "SHIPPED", "DELIVERED", "CANCELLED"] as const;
export type OrderStatus = (typeof ORDER_STATUSES)[number];
