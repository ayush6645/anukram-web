/** The three old pages that had values in their address. */
const WITH_VALUES: Record<string, (take: (name: string) => string) => string> = {
  plan: (take) => `/plans/${take("id")}`,
  lesson: (take) => `/plans/${take("plan")}/lessons/${take("lesson")}`,
  quiz: (take) => `/plans/${take("plan")}/lessons/${take("lesson")}/quiz`
};

/** Links from before December 2026 still work: /plan.html?id=7 is /plans/7 now. */
export function newAddress({ pathname, searchParams }: URL) {
  const [, page] = /^\/([a-z-]+)\.html$/.exec(pathname) ?? [];
  if (!page) return null;
  const rest = new URLSearchParams(searchParams);
  function take(name: string) {
    const value = rest.get(name) ?? "";
    rest.delete(name);
    return encodeURIComponent(value);
  }
  const address = WITH_VALUES[page]?.(take) ?? `/${page}`;
  return rest.size ? `${address}?${rest}` : address;
}
