import { HydrateClient } from "@/trpc/server";
import { pageMetadata } from "@/utils/site-metadata";
import ProjectsPageView from "./projects-page-view";
import AsciiAccent from "../_components/ascii-accent";
import SectionHeading from "../_components/section-heading";
import TechGrid from "../_components/tech-grid";

export const metadata = pageMetadata({
  title: "Projects",
  description:
    "Public projects by Mio Mideal, from recent releases to earlier work.",
  path: "/projects",
});

export default async function ProjectsPage() {
  return (
    <HydrateClient>
      <main className="mio-page py-20">
        <section className="container relative flex flex-col gap-8 overflow-hidden px-4 pt-16">
          <TechGrid />
          <div className="relative flex flex-col gap-4">
            <AsciiAccent />
            <SectionHeading
              as="h1"
              index="01"
              kicker="Archive"
              title="PROJECTS"
            />
            <p className="w-full max-w-2xl font-text leading-7 text-mio-ink-muted">
              Explore the public projects from Mio Mideal, from recent releases
              to earlier work shaped by design, technology, and creative
              collaboration.
            </p>
          </div>
          <ProjectsPageView />
        </section>
      </main>
    </HydrateClient>
  );
}
