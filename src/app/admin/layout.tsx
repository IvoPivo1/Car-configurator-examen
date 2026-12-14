import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: { default: "Admin", template: "%s · Admin · ConfigAuto" },
  robots: { index: false, follow: false },
};

const links = [
  { href: "/admin", label: "All cars" },
  { href: "/admin/cars/new", label: "Add car" },
];

/**
 * Frame around the admin pages. There is no login yet, and nothing can be saved.
 * The admin role check (#60) has to be in place before saving is connected.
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
      <div className="mx-auto w-full max-w-6xl px-6 py-10 md:py-14">{children}</div>
    </>
  );
}
