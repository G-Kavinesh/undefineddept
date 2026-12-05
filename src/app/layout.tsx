import type { Metadata, Viewport } from "next";
import { Analytics } from "@vercel/analytics/next";
import { CartProvider } from "@/lib/cart-context";
import { ThemeProvider } from "@/lib/theme-context";
import EmailPopup from "@/components/EmailPopup";
import Preloader from "@/components/site/Preloader";
import { IS_PRODUCTION, OPEN_GRAPH_BASE, SITE_DESCRIPTION, SITE_NAME, SITE_TITLE, SITE_URL } from "@/lib/site";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: SITE_TITLE, template: `%s — ${SITE_NAME}` },
  description: SITE_DESCRIPTION,
  applicationName: SITE_NAME,
  openGraph: OPEN_GRAPH_BASE,
  twitter: { card: "summary_large_image" },
  appleWebApp: { title: SITE_NAME },
  formatDetection: { telephone: false },
  robots: IS_PRODUCTION ? { index: true, follow: true } : { index: false, follow: false },
};

export const viewport: Viewport = {
  themeColor: "#ffffff",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    // The preloader's inline script adds classes to <html> before React loads
    <html lang="en" suppressHydrationWarning>
      <body>
        <Preloader />
        <ThemeProvider>
          <CartProvider>
            {children}
            <EmailPopup />
          </CartProvider>
        </ThemeProvider>
        <Analytics />
      </body>
    </html>
  );
}
