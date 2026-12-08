import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { revalidateTag } from "next/cache";

const schema = z.object({
  name: z.string().min(1).optional(),
  imageUrl: z.string().optional(),
});

export async function GET() {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const categories = await prisma.category.findMany({
    orderBy: { position: "asc" }
  });
  return NextResponse.json({ data: categories });
}

export async function PATCH(req: Request) {
  const session = await auth();
  const role = (session?.user as { role?: string })?.role;
  if (role !== "MANAGER" && role !== "SUPER_ADMIN") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const body = await req.json();
  const { id } = body;

  if (!id) return NextResponse.json({ error: "Category ID required" }, { status: 400 });

  const parsed = schema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Validation failed" }, { status: 422 });

  await prisma.category.update({
    where: { id },
    data: parsed.data
  });

  revalidateTag("categories");
  return NextResponse.json({ data: { ok: true } });
}