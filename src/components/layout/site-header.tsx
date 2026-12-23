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
      <div className="mx-auto flex min-h-16 max-w-6xl flex-wrap items-center justify-between gap-x-3 px-6 sm:gap-x-6">
        <Logo />
        <nav aria-label="Main">
          <ul className="flex flex-wrap items-center gap-1 sm:gap-2">
            {links.map((link) => (
              <li key={link.href} className={link.href === "/#how-it-works" ? "max-sm:hidden" : ""}>
                <Link href={link.href} className={navLinkStyles}>
                  {link.label}
                </Link>
              </li>
            ))}
            <AccountNav />
          </ul>
        </nav>
      </div>
    </header>
  );
}
