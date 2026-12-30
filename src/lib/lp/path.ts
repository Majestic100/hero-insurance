/** The ad landing pages (/lp/<slug>) have no menu, no banners and their own footer. */
export function isLpPath(pathname: string | null): boolean {
  return pathname?.startsWith("/lp/") ?? false;
}
