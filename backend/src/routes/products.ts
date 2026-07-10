import { Router } from "express";
import { Prisma } from "@prisma/client";
import { z } from "zod";
import { prisma } from "../lib/prisma";
import { validate } from "../middleware/validate";
import { asyncHandler } from "../lib/asyncHandler";
import { requireAuth, requireRole } from "../middleware/auth";
import { ApiError } from "../lib/errors";

const router = Router();

const listQuerySchema = z.object({
  search: z.string().trim().optional(),
  category: z.string().trim().optional(),
  page: z.coerce.number().int().positive().optional().default(1),
  limit: z.coerce.number().int().positive().max(100).optional().default(12),
  sort: z.enum(["price_asc", "price_desc", "newest", "name_asc"]).optional().default("newest"),
});

const productSchema = z.object({
  name: z.string().min(2).max(120),
  description: z.string().min(1).max(2000),
  price: z.coerce.number().positive(),
  stock: z.coerce.number().int().min(0),
  imageUrl: z.string().url(),
  categoryId: z.string().min(1, "categoryId is required"),
});

const productUpdateSchema = productSchema.partial();

router.get(
  "/",
  validate({ query: listQuerySchema }),
  asyncHandler(async (req, res) => {
    const { search, category, page, limit, sort } =
      req.query as unknown as z.infer<typeof listQuerySchema>;

    const where: Prisma.ProductWhereInput = {
      ...(search
        ? {
            OR: [
              { name: { contains: search } },
              { description: { contains: search } },
            ],
          }
        : {}),
      ...(category ? { category: { slug: category } } : {}),
    };

    const orderBy: Prisma.ProductOrderByWithRelationInput =
      sort === "price_asc"
        ? { price: "asc" }
        : sort === "price_desc"
        ? { price: "desc" }
        : sort === "name_asc"
        ? { name: "asc" }
        : { createdAt: "desc" };

    const [items, total] = await Promise.all([
      prisma.product.findMany({
        where,
        orderBy,
        skip: (page - 1) * limit,
        take: limit,
        include: { category: true },
      }),
      prisma.product.count({ where }),
    ]);

    res.json({
      products: items,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.max(1, Math.ceil(total / limit)),
      },
    });
  })
);

router.get(
  "/:id",
  asyncHandler(async (req, res) => {
    const product = await prisma.product.findUnique({
      where: { id: req.params.id },
      include: { category: true },
    });
    if (!product) throw ApiError.notFound("Product not found");
    res.json({ product });
  })
);

router.post(
  "/",
  requireAuth,
  requireRole("ADMIN"),
  validate({ body: productSchema }),
  asyncHandler(async (req, res) => {
    const data = req.body as z.infer<typeof productSchema>;
    const category = await prisma.category.findUnique({ where: { id: data.categoryId } });
    if (!category) throw ApiError.badRequest("Invalid categoryId");

    const product = await prisma.product.create({ data, include: { category: true } });
    res.status(201).json({ product });
  })
);

router.put(
  "/:id",
  requireAuth,
  requireRole("ADMIN"),
  validate({ body: productUpdateSchema }),
  asyncHandler(async (req, res) => {
    const data = req.body as z.infer<typeof productUpdateSchema>;
    if (data.categoryId) {
      const category = await prisma.category.findUnique({ where: { id: data.categoryId } });
      if (!category) throw ApiError.badRequest("Invalid categoryId");
    }
    const product = await prisma.product.update({
      where: { id: req.params.id },
      data,
      include: { category: true },
    });
    res.json({ product });
  })
);

router.delete(
  "/:id",
  requireAuth,
  requireRole("ADMIN"),
  asyncHandler(async (req, res) => {
    await prisma.product.delete({ where: { id: req.params.id } });
    res.status(204).send();
  })
);

export default router;
