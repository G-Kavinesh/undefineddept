"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const PAGES = [
  { href: "/contact", label: "Contact" },
  { href: "/preorder/status", label: "Order status" },
  { href: "/terms", label: "Terms" },
  { href: "/privacy", label: "Privacy" },
  { href: "/cookies", label: "Cookies" },
  { href: "/accessibility", label: "Accessibility" },
];

// Shared navigation for the contact and help pages.
export default function InfoNav() {
  const pathname = usePathname();
  return (
    <nav aria-label="Help" className="ud-info-nav">
      <ul>
        {PAGES.map((p) => (
          <li key={p.href}>
            <Link href={p.href} aria-current={pathname === p.href || (p.href === "/preorder/status" && pathname === "/order-status") ? "page" : undefined}>
              {p.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
