import Link from "next/link";

import { AccountNav, navLinkStyles } from "./account-nav";
import { Logo } from "./logo";

const links = [
  { href: "/#cars", label: "Cars" },
  { href: "/#how-it-works", label: "How it works" },
];

export function SiteHeader() {
  return (
    <header className="border-b border-line">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-6 sm:gap-6">
        <Logo />
        <nav aria-label="Main">
          <ul className="flex items-center gap-1 sm:gap-2">
            {links.map((link) => (
              <li key={link.href} className={link.href === "/#how-it-works" ? "max-sm:hidden" : ""}>
                <Link href={link.href} className={navLinkStyles}>
                  {link.label}
                </Link>
              </li>
            ))}
            <AccountNav />
            <li className="hidden sm:block">
              <span className="ml-1 rounded-full border border-line px-2.5 py-1 text-xs font-medium text-muted">
                Beta
              </span>
            </li>
          </ul>
        </nav>
      </div>
    </header>
  );
}
