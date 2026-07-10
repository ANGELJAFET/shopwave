import { Router } from "express";
import { z } from "zod";
import { prisma } from "../lib/prisma";
import { validate } from "../middleware/validate";
import { asyncHandler } from "../lib/asyncHandler";
import { requireAuth } from "../middleware/auth";
import { ApiError } from "../lib/errors";

const router = Router();

const createOrderSchema = z.object({
  items: z
    .array(
      z.object({
        productId: z.string().min(1),
        quantity: z.number().int().positive(),
      })
    )
    .min(1, "Cart must contain at least one item"),
  shipping: z.object({
    name: z.string().min(2).max(120),
    address: z.string().min(3).max(200),
    city: z.string().min(1).max(100),
    postalCode: z.string().min(1).max(20),
    country: z.string().min(1).max(100),
  }),
});

router.post(
  "/",
  requireAuth,
  validate({ body: createOrderSchema }),
  asyncHandler(async (req, res) => {
    const { items, shipping } = req.body as z.infer<typeof createOrderSchema>;

    // Load products fresh from DB to validate price/stock server-side
    // (never trust client-submitted prices).
    const productIds = items.map((i) => i.productId);
    const products = await prisma.product.findMany({ where: { id: { in: productIds } } });
    const productMap = new Map(products.map((p) => [p.id, p]));

    for (const item of items) {
      const product = productMap.get(item.productId);
      if (!product) {
        throw ApiError.badRequest(`Product ${item.productId} does not exist`);
      }
      if (product.stock < item.quantity) {
        throw ApiError.badRequest(`Insufficient stock for "${product.name}" (available: ${product.stock})`);
      }
    }

    const total = items.reduce((sum, item) => {
      const product = productMap.get(item.productId)!;
      return sum + product.price * item.quantity;
    }, 0);

    const order = await prisma.$transaction(async (tx) => {
      const created = await tx.order.create({
        data: {
          userId: req.user!.userId,
          total,
          shippingName: shipping.name,
          shippingAddress: shipping.address,
          shippingCity: shipping.city,
          shippingPostal: shipping.postalCode,
          shippingCountry: shipping.country,
          items: {
            create: items.map((item) => {
              const product = productMap.get(item.productId)!;
              return {
                productId: product.id,
                name: product.name,
                price: product.price,
                quantity: item.quantity,
              };
            }),
          },
        },
        include: { items: true },
      });

      for (const item of items) {
        await tx.product.update({
          where: { id: item.productId },
          data: { stock: { decrement: item.quantity } },
        });
      }

      return created;
    });

    res.status(201).json({ order });
  })
);

router.get(
  "/",
  requireAuth,
  asyncHandler(async (req, res) => {
    const orders = await prisma.order.findMany({
      where: { userId: req.user!.userId },
      orderBy: { createdAt: "desc" },
      include: { items: true },
    });
    res.json({ orders });
  })
);

router.get(
  "/:id",
  requireAuth,
  asyncHandler(async (req, res) => {
    const order = await prisma.order.findUnique({
      where: { id: req.params.id },
      include: { items: true },
    });
    if (!order) throw ApiError.notFound("Order not found");
    if (order.userId !== req.user!.userId && req.user!.role !== "ADMIN") {
      throw ApiError.forbidden("You do not have access to this order");
    }
    res.json({ order });
  })
);

export default router;
