import Link from "next/link";

import { Logo } from "./logo";

const links = [
  { href: "/#how-it-works", label: "How it works" },
  { href: "/#cars", label: "Cars" },
  { href: "/account/configurations", label: "Saved configurations" },
];

/** Black, like the banner, so the home page ends the way it starts. */
export function SiteFooter() {
  return (
    <footer className="theme-dark">
      <div className="mx-auto max-w-6xl px-6 py-12">
        <div className="flex flex-wrap items-center justify-between gap-x-10 gap-y-6">
          {/* The header already has the name and the link home. */}
          <Logo alt="" inverted />
          <nav aria-label="Footer">
            <ul className="-mx-3 flex flex-wrap">
              {links.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="flex h-10 items-center rounded-full px-3 text-sm font-medium transition-colors hover:bg-stage"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>
        <p className="mt-8 text-sm text-muted">Exam project. All brands and cars are fictional.</p>
      </div>
    </footer>
  );
}
