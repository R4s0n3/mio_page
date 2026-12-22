import Image from "next/image";
import Link from "next/link";

import AsciiAccent from "./ascii-accent";
import TechGrid from "./tech-grid";

const socialLinks: SocialListItem[] = [
  {
    id: "discord",
    link: "https://discord.gg/S7c48jzmnY",
    icon: "discord",
  },
  {
    id: "instagram",
    link: "https://instagram.com/miomideal",
    icon: "instagram",
  },
  {
    id: "tiktok",
    link: "https://tiktok.com/@mio.mideal",
    icon: "tiktok",
  },
  {
    id: "twitter",
    link: "https://x.com/miomideal",
    icon: "twitter",
  },
];

const legalLinks = [
  { href: "/legal-notice", label: "Imprint" },
  { href: "/privacy-policy", label: "Privacy Policy" },
  { href: "/terms-and-conditions", label: "Terms" },
  { href: "/right-of-withdrawal", label: "Right of Withdrawal" },
];

export default function Footer() {
  return (
    <footer className="relative flex w-full items-center justify-center overflow-hidden border-t border-mio-border bg-mio-bg p-8 font-text text-mio-ink">
      <TechGrid />
      <div className="container relative flex flex-col items-center justify-center gap-8">
        <AsciiAccent />
        <div className="flex w-full flex-col gap-3">
          <p className="mio-kicker text-center">04 / Studio</p>
          <h5 className="w-full text-center font-headline text-4xl uppercase leading-none text-mio-ink">
            Come hang with us!
          </h5>
          <div className="relative h-px w-full bg-mio-border">
            <span className="absolute left-1/2 top-0 h-px w-12 -translate-x-1/2 bg-[color-mix(in_srgb,var(--mio-accent)_70%,transparent)]" />
          </div>
        </div>
        <div className="flex w-full items-center justify-center gap-4">
          {socialLinks.map((link) => (
            <Link key={link.id} href={link.link}>
              <Image
                className="size-7 opacity-80 transition-opacity duration-mio hover:opacity-100"
                src={`/assets/social-media/${link.icon}.svg`}
                alt={link.id}
                width={50}
                height={50}
              />
            </Link>
          ))}
        </div>

        <div className="flex flex-col gap-4 text-xs uppercase tracking-wide lg:flex-row">
          {legalLinks.map((link) => (
            <Link
              className="text-center text-mio-ink-muted underline underline-offset-4 transition-colors duration-mio hover:text-mio-accent"
              key={link.href}
              href={link.href}
            >
              {link.label}
            </Link>
          ))}
        </div>
        <p className="font-text text-xs uppercase tracking-[0.18em] text-mio-ink-whisper">
          © {year} Mio Mideal
        </p>
      </div>
    </footer>
  );
}

type SocialListItem = {
  id: string;
  link: string;
  icon: string;
};

const year = new Date().getFullYear();
