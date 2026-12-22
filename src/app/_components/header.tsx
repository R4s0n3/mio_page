import {
  BuildingStorefrontIcon,
  GlobeAltIcon,
} from "@heroicons/react/24/solid";
import Link from "next/link";
import CartIcon from "./cart-icon";
import HeaderNav from "./header-nav";

export default async function Header() {
  return (
    <header className="fixed top-0 z-50 flex w-full items-center justify-center border-b border-mio-border bg-mio-bg/95 p-2 font-headline text-xl text-mio-ink backdrop-blur-sm">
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
