export interface PublicBlogSummary {
  id: string;
  title: string;
  subtitle: string | null;
  slug: string | null;
  order: number;
  publico: boolean;
  createdAt: string;
  items: { id: string; img: string }[];
}

// Share only the in-flight request between Footer and Artigos.
// The CDN, not a persistent browser cache, governs freshness.
let inFlight: Promise<PublicBlogSummary[]> | undefined;

export async function fetchPublicBlogSummaries(fetcher: typeof fetch = fetch): Promise<PublicBlogSummary[]> {
  if (!inFlight) {
    const request = fetcher("/api/public/blog-summary", { method: "GET" }).then(async response => {
      if (!response.ok) throw new Error("Não foi possível carregar os artigos.");
      const data = await response.json();
      if (!data.success || !Array.isArray(data.posts)) throw new Error("Resposta inválida do blog.");
      return data.posts as PublicBlogSummary[];
    });
    inFlight = request;
  }
  const request = inFlight;
  try {
    return await request;
  } finally {
    if (inFlight === request) inFlight = undefined;
  }
}
