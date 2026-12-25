"use client";

import { BookOpen, CalendarDays, Heart, Search, Refrigerator, UserRound } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useKitchen } from "@/lib/store";
import { LogoMark } from "./logo";

const NAV = [
  { href: "/find", label: "Find", icon: Search },
  { href: "/recipes", label: "Recipes", icon: BookOpen },
  { href: "/planner", label: "Planner", icon: CalendarDays },
  { href: "/pantry", label: "Kitchen", icon: Refrigerator },
  { href: "/favorites", label: "Saved", icon: Heart },
];

export function Header() {
  const path = usePathname();
  const kitchen = useKitchen();
  const counts: Record<string, number> = { "/pantry": Object.keys(kitchen.pantry).length, "/favorites": Object.keys(kitchen.favorites).length };
  const active = (href: string) => path === href || path.startsWith(`${href}/`);

  return (
    <>
      <a href="#main" className="sr-only z-50 rounded-full bg-haldi px-4 py-2 font-semibold focus:not-sr-only focus:fixed focus:top-3 focus:left-3">
        Skip to content
      </a>
      <header className="site sticky top-0 z-40 border-b border-line bg-paper/95 backdrop-blur">
        <div className="wrap flex h-16 items-center justify-between gap-4">
          <Link href="/" className="flex items-center gap-2.5 rounded-full text-xl font-bold tracking-tight" aria-label="BachatRasoi home">
            <LogoMark />
            <span>
              Bachat<span className="text-baingan">Rasoi</span>
            </span>
          </Link>
          <nav aria-label="Main" className="hidden items-center gap-1 md:flex">
            {NAV.map(({ href, label }) => (
              <Link
                key={href}
                href={href}
                aria-current={active(href) ? "page" : undefined}
                className="flex min-h-11 items-center gap-1.5 rounded-full px-4 font-medium hover:bg-baingan-soft aria-[current]:bg-baingan aria-[current]:text-white"
              >
                {label}
                {counts[href] > 0 && <span aria-hidden className="rounded-full bg-haldi px-1.5 text-sm font-semibold text-ink tabular-nums">{counts[href]}</span>}
              </Link>
            ))}
          </nav>
          <Link href="/account" aria-label="Account and sync" aria-current={active("/account") ? "page" : undefined} className="icon-btn hover:bg-baingan-soft aria-[current]:bg-baingan aria-[current]:text-white">
            <UserRound size={22} />
          </Link>
        </div>
      </header>
      <nav aria-label="Main" className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-card pb-[env(safe-area-inset-bottom)] md:hidden">
        <ul className="grid grid-cols-5">
          {NAV.map(({ href, label, icon: Icon }) => (
            <li key={href}>
              <Link href={href} aria-current={active(href) ? "page" : undefined} className="group flex min-h-16 flex-col items-center justify-center gap-0.5 text-sm text-mute aria-[current]:font-semibold aria-[current]:text-baingan">
                <span className="relative rounded-full px-3.5 py-1 group-aria-[current]:bg-baingan-soft">
                  <Icon size={21} />
                  {counts[href] > 0 && <span aria-hidden className="absolute -top-1 -right-0.5 rounded-full bg-haldi px-1.5 text-xs font-bold text-ink tabular-nums">{counts[href]}</span>}
                </span>
                {label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </>
  );
}
