import Image from "next/image";
import Link from "next/link";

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
    <footer className="flex w-full items-center justify-center gap-8 border-t border-mio-border bg-mio-bg p-8 font-text text-mio-ink">
      <div className="container flex flex-col items-center justify-center gap-8">
        <h5 className="w-full text-center font-subhead text-2xl uppercase tracking-wide text-mio-ink">
          Come hang with us!
        </h5>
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
