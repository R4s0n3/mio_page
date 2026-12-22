import Image from "next/image";

const PIXEL_COUNT = 64;

export default function HeroLogo() {
  return (
    <div className="hero-logo size-56">
      <Image
        className="hero-logo-mark size-56"
        alt="Mio Mideal logo"
        width={225}
        height={225}
        src="/SVG/logo.svg"
        priority
      />
      <div className="hero-logo-pixels" aria-hidden>
        {Array.from({ length: PIXEL_COUNT }, (_, index) => (
          <span
            key={index}
            style={{
              animationDelay: `${(index % 8) * 18 + Math.floor(index / 8) * 12}ms`,
            }}
          />
        ))}
      </div>
    </div>
  );
}
