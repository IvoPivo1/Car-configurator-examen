"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense } from "react";

import { LogoutButton } from "@/features/auth/logout-button";
import { authClient } from "@/lib/auth/client";
import { loginPath } from "@/lib/auth/redirect";
import { isAdmin } from "@/lib/auth/roles";

import { HeaderMenu } from "./header-menu";
import { LogoLink } from "./logo";

type NavLink = { href: string; label: string };

const siteLinks: NavLink[] = [
  { href: "/#cars", label: "Cars" },
  { href: "/#how-it-works", label: "How it works" },
];

const LOGIN_PAGES = ["/login", "/register"];

/** Pages that start black. The header is black there too, so the two run together. */
const DARK_PAGES = ["/", ...LOGIN_PAGES];

export function SiteHeader() {
  return (
    // Addresses that are only known on request, such as a saved car, get the plain header first.
    <Suspense fallback={<Header pathname="" />}>
      <CurrentHeader />
    </Suspense>
  );
}

function CurrentHeader() {
  return <Header pathname={usePathname()} />;
}

/**
 * The login state is read in the browser. The header is on every page, and the catalogue
 * pages must stay fully static (`ensureStatic`), so the server never reads the cookie here.
 * Pages that need a login check it on the server themselves.
 */
function Header({ pathname }: { pathname: string }) {
  const { data: session, isPending } = authClient.useSession();
  const user = session?.user;
  const dark = DARK_PAGES.includes(pathname);

  // Brings people back to the page they were on. Not shown until the login state is known, so it
  // never flashes for a user, and not on the login pages: those have their own links, which also
  // remember a car that is waiting to be saved.
  const login: NavLink | null =
    !user && !isPending && !LOGIN_PAGES.includes(pathname)
      ? { href: loginPath(pathname), label: "Log in" }
      : null;
  const userLinks: NavLink[] = user
    ? [
        ...(isAdmin(user) ? [{ href: "/admin", label: "Admin" }] : []),
        { href: "/account/configurations", label: "Saved configurations" },
      ]
    : [];
  const account: NavLink = { href: "/account", label: "Account" };

  const current = ({ href }: NavLink) =>
    pathname === href || (href === "/admin" && pathname.startsWith("/admin/"))
      ? ("page" as const)
      : undefined;

  const inBar = (link: NavLink) => (
    <li key={link.href}>
      <Link href={link.href} aria-current={current(link)} className={barItem}>
        {link.label}
      </Link>
    </li>
  );
  const inPanel = (link: NavLink) => (
    <li key={link.href}>
      <Link href={link.href} aria-current={current(link)} className={panelItem}>
        {link.label}
      </Link>
    </li>
  );

  // A new menu after moving to another page or logging in or out, so it is closed again.
  const menuKey = `${pathname} ${user?.id}`;

  return (
    <header className={`relative z-30 ${dark ? "theme-dark" : "border-b border-line"}`}>
      <div className="mx-auto flex min-h-16 max-w-6xl flex-wrap items-center gap-x-6 px-6">
        <LogoLink inverted={dark} />

        <nav aria-label="Main" className="flex flex-1 items-center max-md:hidden">
          <ul className="flex items-center">{siteLinks.map(inBar)}</ul>
          {user && (
            <ul className="ml-auto flex items-center">
              {userLinks.map(inBar)}
              <li className="relative ml-2">
                <HeaderMenu
                  key={menuKey}
                  buttonClassName="flex h-10 cursor-pointer items-center gap-2 rounded-full border border-line pr-3 pl-1 text-sm font-medium transition-colors hover:bg-stage"
                  panelClassName="absolute top-full right-0 mt-2 w-64 rounded-xl border border-line bg-background p-2 shadow-lg shadow-black/10"
                  label={(open) => (
                    <>
                      <span
                        aria-hidden="true"
                        className="flex size-8 items-center justify-center rounded-full bg-foreground text-inverse"
                      >
                        {[...user.name][0]?.toUpperCase()}
                      </span>
                      <span className="max-w-28 truncate">{user.name.split(" ")[0]}</span>
                      <span className="sr-only">, your account</span>
                      <Chevron open={open} />
                    </>
                  )}
                >
                  <p className="truncate border-b border-line px-3 pt-1.5 pb-3 text-sm text-muted">
                    {user.email}
                  </p>
                  <ul className="mt-2">
                    {inPanel(account)}
                    <li>
                      <LogoutButton className={panelItem} />
                    </li>
                  </ul>
                </HeaderMenu>
              </li>
            </ul>
          )}
          {login && (
            <Link
              href={login.href}
              className="ml-auto flex h-10 items-center rounded-full border border-muted px-5 text-sm font-medium transition-colors hover:bg-stage"
            >
              {login.label}
            </Link>
          )}
        </nav>

        {/* No room for every link on a phone, so they are all in one menu. */}
        <nav aria-label="Main" className="-mr-3 ml-auto md:hidden">
          <HeaderMenu
            key={menuKey}
            buttonClassName="flex h-11 cursor-pointer items-center gap-2 rounded-full px-3 text-sm font-medium"
            panelClassName="absolute inset-x-0 top-full border-y border-line bg-background px-6 pt-2 pb-6"
            label={(open) => (
              <>
                Menu
                <MenuLines open={open} />
              </>
            )}
          >
            <ul className="-mx-3 [&_a]:h-12 [&_a]:text-lg [&_button]:h-12 [&_button]:text-lg">
              {siteLinks.map(inPanel)}
              {login && inPanel(login)}
              {user && (
                <>
                  {userLinks.map(inPanel)}
                  {inPanel(account)}
                  <li>
                    <LogoutButton className={panelItem} />
                  </li>
                </>
              )}
            </ul>
          </HeaderMenu>
        </nav>
      </div>
    </header>
  );
}

const barItem =
  "flex h-10 items-center rounded-full px-3 text-sm font-medium whitespace-nowrap transition-colors hover:bg-stage aria-[current=page]:underline aria-[current=page]:decoration-2 aria-[current=page]:underline-offset-8";

const panelItem =
  "flex h-10 w-full cursor-pointer items-center rounded-lg px-3 text-sm font-medium transition-colors hover:bg-stage aria-[current=page]:bg-stage";

function Chevron({ open }: { open: boolean }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 12 12"
      className={`size-3 fill-none stroke-current stroke-[1.5] transition-transform ${open ? "rotate-180" : ""}`}
    >
      <path d="M2 4.5 6 8.5 10 4.5" />
    </svg>
  );
}

/** Two lines that become a cross while the menu is open. */
function MenuLines({ open }: { open: boolean }) {
  const line = "origin-center transition-transform [transform-box:fill-box]";
  return (
    <svg aria-hidden="true" viewBox="0 0 20 20" className="size-5 stroke-current stroke-[1.5]">
      <path d="M2 7H18" className={`${line} ${open ? "translate-y-[3px] rotate-45" : ""}`} />
      <path d="M2 13H18" className={`${line} ${open ? "-translate-y-[3px] -rotate-45" : ""}`} />
    </svg>
  );
}
