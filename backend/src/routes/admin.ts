import { Router } from "express";
import { z } from "zod";
import { ORDER_STATUSES } from "../lib/enums";
import { prisma } from "../lib/prisma";
import { validate } from "../middleware/validate";
import { asyncHandler } from "../lib/asyncHandler";
import { requireAuth, requireRole } from "../middleware/auth";

const router = Router();

// All routes in this file are admin-only.
router.use(requireAuth, requireRole("ADMIN"));

router.get(
  "/orders",
  asyncHandler(async (_req, res) => {
    const orders = await prisma.order.findMany({
      orderBy: { createdAt: "desc" },
      include: { items: true, user: { select: { id: true, name: true, email: true } } },
    });
    res.json({ orders });
  })
);

const statusSchema = z.object({
  status: z.enum(ORDER_STATUSES),
});

router.patch(
  "/orders/:id/status",
  validate({ body: statusSchema }),
  asyncHandler(async (req, res) => {
    const { status } = req.body as z.infer<typeof statusSchema>;
    const order = await prisma.order.update({
      where: { id: req.params.id },
      data: { status },
      include: { items: true },
    });
    res.json({ order });
  })
);

router.get(
  "/stats",
  asyncHandler(async (_req, res) => {
    const [userCount, productCount, orderCount, revenue] = await Promise.all([
      prisma.user.count(),
      prisma.product.count(),
      prisma.order.count(),
      prisma.order.aggregate({ _sum: { total: true } }),
    ]);
    res.json({
      stats: {
        userCount,
        productCount,
        orderCount,
        totalRevenue: revenue._sum.total ?? 0,
      },
    });
  })
);

export default router;
