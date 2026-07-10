import { Router } from "express";
import { z } from "zod";
import { prisma } from "../lib/prisma";
import { validate } from "../middleware/validate";
import { asyncHandler } from "../lib/asyncHandler";
import { requireAuth, requireRole } from "../middleware/auth";
import { ApiError } from "../lib/errors";

const router = Router();

function slugify(name: string) {
  return name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

const categorySchema = z.object({
  name: z.string().min(2).max(60),
});

router.get(
  "/",
  asyncHandler(async (_req, res) => {
    const categories = await prisma.category.findMany({
      orderBy: { name: "asc" },
      include: { _count: { select: { products: true } } },
    });
    res.json({ categories });
  })
);

router.post(
  "/",
  requireAuth,
  requireRole("ADMIN"),
  validate({ body: categorySchema }),
  asyncHandler(async (req, res) => {
    const { name } = req.body as z.infer<typeof categorySchema>;
    const category = await prisma.category.create({
      data: { name, slug: slugify(name) },
    });
    res.status(201).json({ category });
  })
);

router.put(
  "/:id",
  requireAuth,
  requireRole("ADMIN"),
  validate({ body: categorySchema }),
  asyncHandler(async (req, res) => {
    const { name } = req.body as z.infer<typeof categorySchema>;
    const category = await prisma.category.update({
      where: { id: req.params.id },
      data: { name, slug: slugify(name) },
    });
    res.json({ category });
  })
);

router.delete(
  "/:id",
  requireAuth,
  requireRole("ADMIN"),
  asyncHandler(async (req, res) => {
    const productsUsingCategory = await prisma.product.count({ where: { categoryId: req.params.id } });
    if (productsUsingCategory > 0) {
      throw ApiError.badRequest("Cannot delete a category that still has products assigned to it");
    }
    await prisma.category.delete({ where: { id: req.params.id } });
    res.status(204).send();
  })
);

export default router;
