"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

const navLinks = [
  { label: "projects", href: "/projects" },
  { label: "about", href: "/#about" },
  { label: "merch", href: "/#merch" },
];

export default function HeaderNav() {
  const pathname = usePathname();
  const [hash, setHash] = useState("");

  useEffect(() => {
    const syncHash = () => setHash(window.location.hash);
    syncHash();
    window.addEventListener("hashchange", syncHash);
    return () => window.removeEventListener("hashchange", syncHash);
  }, [pathname]);

  return (
    <div className="flex gap-4">
      {navLinks.map((item) => {
        const active = isActive(item.href, pathname, hash);
        return (
          <Link
            key={item.label}
            href={item.href}
            aria-current={active ? "page" : undefined}
            className={`relative uppercase tracking-wide transition-colors duration-mio after:absolute after:inset-x-0 after:-bottom-1 after:h-px after:bg-[color-mix(in_srgb,var(--mio-accent)_70%,transparent)] after:transition-opacity after:duration-mio hover:text-mio-accent hover:after:opacity-100 focus-visible:text-mio-accent focus-visible:after:opacity-100 ${
              active ? "text-mio-accent after:opacity-100" : "after:opacity-0"
            }`}
          >
            {item.label}
          </Link>
        );
      })}
    </div>
  );
}

function isActive(href: string, pathname: string, hash: string) {
  if (href === "/projects") return pathname.startsWith("/projects");
  if (href === "/#about") return pathname === "/" && hash === "#about";
  if (href === "/#merch") {
    return (
      (pathname === "/" && hash === "#merch") ||
      pathname.startsWith("/product") ||
      pathname === "/cart"
    );
  }
  return false;
}
