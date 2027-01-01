/** The value of one cookie in a `Cookie` header. */
export function readCookie(header: string | null, name: string): string | null {
  const start = `${name}=`;
  const cookie = header
    ?.split(';')
    .map((part) => part.trim())
    .find((part) => part.startsWith(start));
  return cookie?.slice(start.length) || null;
}
