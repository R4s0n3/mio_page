import Link from "next/link";

import { HydrateClient } from "@/trpc/server";
import ProjectsGrid from "./_components/projects-grid";
import CreatorSection from "./_components/creator-section";
import MerchCarousel from "./_components/merch-carousel";
import SponsorSpot from "./_components/sponsor-spot";
import TappenUpdate from "./_components/tappen-update";
import HeroLogo from "./_components/hero-logo";
import SectionHeading from "./_components/section-heading";
import TechGrid from "./_components/tech-grid";
import HoloLiquidStage from "@/components/holo-liquid-stage";

export default async function Home() {
  return (
    <HydrateClient>
      <main className="mio-page gap-16 py-20">
        <section
          id="home"
          className="container relative flex flex-col justify-center gap-12 overflow-hidden px-4 pt-16"
        >
          <TechGrid />
          <div className="relative flex w-full flex-col items-center justify-center gap-4">
            <HeroLogo />
            <h1 className="font-headline text-5xl text-mio-ink sm:text-[5rem]">
              Mio Mideal
            </h1>
          </div>
          <div className="relative w-full">
            <HoloLiquidStage />
          </div>
          <div id="sponsors" className="relative w-full scroll-mt-24">
            <SponsorSpot placement="HERO_BILLBOARD" variant="billboard" />
            <p className="mx-auto mt-3 max-w-xl text-center font-text text-[11px] uppercase tracking-[0.14em] text-mio-ink-whisper">
              Sponsor perk · Every sponsor gets a little Mio mystery care
              package. We&apos;ll email you after checkout to arrange the
              surprise.
            </p>
          </div>
        </section>
        <TappenUpdate />
        <section
          id="projects"
          className="container flex flex-col gap-8 px-4 py-8"
        >
          <div className="grid items-start gap-8 lg:grid-cols-[1fr_21rem]">
            <div className="flex flex-col gap-6">
              <SectionHeading
                index="01"
                kicker="Projects"
                title="FEATURED PROJECTS"
              />
              <p className="w-full max-w-md font-text leading-7 text-mio-ink-muted">
                At Mio Mideal, we champion creativity to master projects
                embodying excellence and bold innovation. Explore our work!
                We&apos;re happy to showcase expertise and impactful solutions
                with every piece of it.
              </p>
            </div>
            <SponsorSpot placement="PROJECTS_CORNER" variant="corner" />
          </div>
          <ProjectsGrid />
          <SponsorSpot placement="PROJECTS_STRIP" variant="strip" />
          <Link
            className="w-fit font-subhead text-lg uppercase tracking-wide text-mio-ink underline decoration-mio-border underline-offset-4 transition-colors duration-mio hover:text-mio-accent hover:decoration-mio-accent"
            href="/projects"
          >
            View all projects
          </Link>
        </section>
        <section id="about" className="container flex flex-col gap-8 px-4 py-8">
          <div className="grid items-start gap-10 lg:grid-cols-[1fr_22rem]">
            <div className="flex flex-col gap-6">
              <SectionHeading index="02" kicker="Studio" title="ABOUT" />
              <p className="w-full max-w-md font-text leading-7 text-mio-ink-muted">
                Innovation is my craft. Through creativity and curiosity, I
                shape ideas into experiences that inspire, engage, and already
                make a difference in real-world scenarios. Every project
                reflects my commitment to bold thinking, meticulous design, and
                a genuine passion for creating meaningful impact.
              </p>
            </div>
            <SponsorSpot placement="ABOUT_SIDECAR" variant="sidecar" />
          </div>
          <CreatorSection />
        </section>
        <section id="merch" className="container flex flex-col gap-8 px-4 py-8">
          <SectionHeading index="03" kicker="Shop" title="MERCH" />
          <p className="w-full max-w-md font-text leading-7 text-mio-ink-muted">
            This isn&#39;t really about merch. It&#39;s about that thin layer
            between creating for love and creating to stay afloat. We put our
            ideas on fabric and paper, not because that&#39;s truly what we
            believe in, but to keep our mission alive.
          </p>
          <SponsorSpot placement="MERCH_BANNER" variant="banner" />
          <div className="w-full">
            <MerchCarousel />
          </div>
        </section>
        <section className="container flex justify-end px-4 pb-4 pt-8">
          <div className="w-full sm:max-w-sm">
            <SponsorSpot placement="FOOTER_STAMP" variant="stamp" />
          </div>
        </section>
      </main>
    </HydrateClient>
  );
}
