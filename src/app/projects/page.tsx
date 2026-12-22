import { HydrateClient } from "@/trpc/server";
import { pageMetadata } from "@/utils/site-metadata";
import ProjectsPageView from "./projects-page-view";
import SectionHeading from "../_components/section-heading";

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
        <section className="container flex flex-col gap-8 px-4 pt-16">
          <div className="flex flex-col gap-4">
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
