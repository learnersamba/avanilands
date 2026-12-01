"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { type ReactNode, Suspense } from "react";

const base =
  "relative py-2 text-[0.9rem] font-medium transition-colors after:absolute after:inset-x-0 after:-bottom-0.5 after:h-0.5 after:rounded-full after:bg-sand after:transition-opacity";
const idle = "text-white/85 after:opacity-0 hover:text-sand";
const current = "text-sand after:opacity-100";

/**
 * Header link: gold with an underline when it is the current section.
 * The current page is only known in the browser (usePathname), so pages are
 * pre-built with the plain link and the highlight streams in. Without the
 * Suspense boundary, `next build` stops on pages like /no-longer-available.
 */
export function NavLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <Suspense
      fallback={
        <Link href={href} className={`${base} ${idle}`}>
          {children}
        </Link>
      }
    >
      <ActiveNavLink href={href}>{children}</ActiveNavLink>
    </Suspense>
  );
}

function ActiveNavLink({ href, children }: { href: string; children: ReactNode }) {
  const pathname = usePathname();
  const active = href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);
  return (
    <Link href={href} aria-current={active ? "page" : undefined} className={`${base} ${active ? current : idle}`}>
      {children}
    </Link>
  );
}
