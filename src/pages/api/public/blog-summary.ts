import type { NextApiRequest, NextApiResponse } from "next";
import prisma from "../../../../lib/prisma";
import { setPrivateNoStore, setPublicContentCache } from "../../../lib/publicCache";

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  setPrivateNoStore(res);
  if (req.method !== "GET") {
    res.setHeader("Allow", "GET");
    return res.status(405).json({ success: false, message: "Método não permitido." });
  }
  try {
    // Artigos and Footer use only metadata and one cover image, not article bodies.
    const posts = await prisma.blog.findMany({
      where: { publico: true },
      orderBy: [{ order: "asc" }, { id: "asc" }],
      select: {
        id: true, title: true, subtitle: true, slug: true, order: true,
        publico: true, createdAt: true,
        items: { take: 1, orderBy: [{ createdAt: "asc" }, { id: "asc" }], select: { id: true, img: true } },
      },
    });
    setPublicContentCache(res);
    return res.status(200).json({ success: true, posts });
  } catch (error) {
    console.error("[public/blog-summary]", error);
    return res.status(500).json({ success: false, message: "Erro ao carregar artigos." });
  }
}
