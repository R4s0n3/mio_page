import {
  BuildingStorefrontIcon,
  GlobeAltIcon,
} from "@heroicons/react/24/solid";
import Link from "next/link";
import CartIcon from "./cart-icon";
import HeaderNav from "./header-nav";

export default async function Header() {
  return (
    <header className="site-header fixed top-0 z-50 flex w-full items-center justify-center border-b border-mio-border bg-[color-mix(in_srgb,var(--mio-bg)_95%,transparent)] p-2 font-headline text-xl text-mio-ink backdrop-blur-sm">
      <div className="container flex justify-between px-4">
        <div className="flex gap-4">
          <Link href="/" aria-label="Mio Mideal home">
            <GlobeAltIcon className="size-6 transition-colors duration-mio hover:text-mio-accent" />
          </Link>
        </div>
        <HeaderNav />
        <div className="flex gap-4">
          <CartIcon />
          <Link href="/#merch" aria-label="Shop">
            <BuildingStorefrontIcon className="size-6 transition-colors duration-mio hover:text-mio-accent" />
          </Link>
        </div>
      </div>
    </header>
  );
}
