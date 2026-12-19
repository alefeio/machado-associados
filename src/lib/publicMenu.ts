import prisma from "../../lib/prisma";
import type { LinkItem, MenuData } from "../types";

export async function loadPublicMenu(requireLinks = false): Promise<MenuData | null> {
  const row = await prisma.menu.findFirst({ orderBy: { id: "asc" } });
  if (!row || !Array.isArray(row.links) || (requireLinks && !row.links.length)) return null;
  const links = (row.links as unknown as LinkItem[]).map(({ id, text, url }) => ({ id, text, url }));
  return { logoUrl: row.logoUrl || "/images/logo.png", links };
}
