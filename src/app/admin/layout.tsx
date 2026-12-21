import type { Metadata } from "next";
import Link from "next/link";
import { Suspense, type ReactNode } from "react";

import { PageLoading } from "@/components/page-loading";
import { requireAdmin } from "@/server/session";

// Checks the admin role on every visit.
export const instant = false;

export const metadata: Metadata = {
  title: { default: "Admin", template: "%s · Admin · ConfigAuto" },
  robots: { index: false, follow: false },
};

const links = [
  { href: "/admin", label: "All cars" },
  { href: "/admin/cars/new", label: "Add car" },
  { href: "/admin/brands/new", label: "Add brand" },
];

/**
 * Frame around the admin pages. The frame shows at once; the pages inside only
 * render once the role check has passed. Others are sent to the login page or get
 * the 403 page. Each admin page also checks the role itself, because a layout does
 * not run again when the user moves between pages.
 */
export default function AdminLayout({ children }: LayoutProps<"/admin">) {
  return (
    <>
      <div className="bg-stage">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-8 gap-y-1 px-6 py-2">
          <p className="text-sm font-semibold">Admin panel</p>
          <nav aria-label="Admin">
            <ul className="flex gap-6">
              {links.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="flex h-9 items-center text-sm font-medium underline-offset-4 hover:underline"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </div>
      <div className="mx-auto w-full max-w-6xl px-6 py-10 md:py-14">
        <Suspense fallback={<PageLoading label="Loading the admin panel" padded={false} />}>
          <AdminOnly>{children}</AdminOnly>
        </Suspense>
      </div>
    </>
  );
}

/** Renders the admin pages only for admins. */
async function AdminOnly({ children }: { children: ReactNode }) {
  await requireAdmin();
  return children;
}
