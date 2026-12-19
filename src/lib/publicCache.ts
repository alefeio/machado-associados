type HeaderResponse = { setHeader(name: string, value: string): unknown };

export function setPublicContentCache(res: HeaderResponse): void {
  res.setHeader("Cache-Control", "public, max-age=0, s-maxage=60, must-revalidate");
}

export function setPrivateNoStore(res: HeaderResponse): void {
  res.setHeader("Cache-Control", "private, no-store, max-age=0");
}
