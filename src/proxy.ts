import { NextResponse, type NextRequest } from "next/server";
import { COMING_SOON } from "@/lib/site";

// While COMING_SOON (lib/site.ts) is on, only the coming soon home page and the
// about page are open. Every other page sends visitors to the home page, and
// product photos and product share cards return 404, including when asked for
// through the image optimizer. Setting COMING_SOON to false opens everything again.

// Pages that stay open. The admin stays reachable so pre-orders can still be managed.
const OPEN_PAGES = new Set(["/", "/about", "/manage-cb26"]);

// Product photos in public/images/products. The coming soon page uses
// hero-ud-01-duo.webp instead.
const PRODUCT_PHOTO = /^\/images\/products\//;

function isProductPhoto(path: string) {
  try {
    path = decodeURIComponent(path);
  } catch {}
  return PRODUCT_PHOTO.test(path.toLowerCase());
}

function notFound() {
  return new NextResponse("Not found", { status: 404 });
}

export function proxy(request: NextRequest) {
  if (!COMING_SOON) return NextResponse.next();
  const { pathname, searchParams } = request.nextUrl;

  if (pathname === "/_next/image") {
    const src = searchParams.get("url") ?? "";
    let path = src;
    try {
      path = new URL(src, request.url).pathname;
    } catch {}
    return isProductPhoto(path) ? notFound() : NextResponse.next();
  }

  if (pathname.startsWith("/images/")) {
    return isProductPhoto(pathname) ? notFound() : NextResponse.next();
  }

  if (pathname.startsWith("/shop/") && pathname.endsWith("/og.jpg")) return notFound();

  // Files: icons, robots.txt, sitemap.xml, the manifest, the home share image and
  // everything else in public/
  if (/\.[a-z0-9]+$/i.test(pathname)) return NextResponse.next();

  const page = pathname.length > 1 ? pathname.replace(/\/+$/, "") : pathname;
  if (OPEN_PAGES.has(page)) return NextResponse.next();

  // Shop, pre-order, bag, checkout, contact, links, help and legal pages
  return NextResponse.redirect(new URL("/", request.url), 307);
}

export const config = {
  // Every page and file but Next.js's own (scripts, styles, dev tools) and the API
  // routes (the email signup and the admin use those), plus the image optimizer
  matcher: ["/((?!_next/|__nextjs|api/).*)", "/_next/image"],
};
