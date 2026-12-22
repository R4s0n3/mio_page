"use client";

import {
  ArrowTopRightOnSquareIcon,
  XMarkIcon,
} from "@heroicons/react/24/solid";
import Link from "next/link";
import { useMemo, useState } from "react";

import { isTappenProject, tappenCopy } from "@/content/tappen-update";
import LoadingSpinner from "../_components/loading-spinner";
import ProjectItem from "../_components/project-item";
import { TappenActionLinks } from "../_components/tappen-update";
import { api, type RouterOutputs } from "@/trpc/react";

type Project = RouterOutputs["project"]["getAllPublic"][number];

const fallbackImage = "/SVG/logo.svg";

export default function ProjectsPageView() {
  const [selectedProjectId, setSelectedProjectId] = useState<number | null>(
    null,
  );
  const { data: projects, isLoading } = api.project.getAllPublic.useQuery();

  const selectedProject = useMemo(
    () => projects?.find((project) => project.id === selectedProjectId) ?? null,
    [projects, selectedProjectId],
  );

  const handleSelectProject = (projectId: number) => {
    setSelectedProjectId(projectId);
  };

  const handleCloseProject = () => {
    setSelectedProjectId(null);
  };

  if (isLoading) return <LoadingSpinner />;

  if (!projects?.length) {
    return (
      <div className="rounded-card border border-mio-border bg-mio-surface-1 p-6 font-text text-mio-ink-muted">
        No public projects are available right now.
      </div>
    );
  }

  return (
    <div className="grid w-full gap-8 lg:grid-cols-[minmax(0,1.2fr)_minmax(20rem,0.8fr)]">
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        {projects.map((project) => (
          <ProjectItem
            key={project.id}
            id={project.id}
            name={project.name}
            url={project.url}
            image={normalizeImage(project)}
            badge={isTappenProject(project) ? tappenCopy.badge : undefined}
            isSelected={selectedProjectId === project.id}
            onSelect={() => handleSelectProject(project.id)}
          />
        ))}
      </div>

      {selectedProject ? (
        <aside className="holo-foil fixed inset-x-4 top-14 z-40 flex max-h-[45dvh] flex-col gap-4 overflow-y-auto rounded-card border border-mio-border bg-mio-bg p-5 lg:sticky lg:inset-x-auto lg:top-20 lg:z-auto lg:h-fit lg:max-h-none lg:min-h-64 lg:gap-5 lg:overflow-visible lg:bg-mio-surface-1 lg:p-6">
          <div className="flex items-center justify-between gap-4">
            <p className="mio-kicker">Project info</p>
            <button
              type="button"
              aria-label="Close project info"
              onClick={handleCloseProject}
              className="rounded-md p-1 text-mio-ink transition-colors duration-mio hover:bg-mio-surface-2 hover:text-mio-accent"
            >
              <XMarkIcon className="size-6" />
            </button>
          </div>
          <>
            <div className="flex flex-wrap items-center gap-3">
              <h2 className="font-headline text-4xl text-mio-ink">
                {selectedProject.name}
              </h2>
              {isTappenProject(selectedProject) ? (
                <span className="rounded-full border border-mio-border-strong px-3 py-1 font-text text-[11px] uppercase tracking-wide text-mio-ink-muted">
                  {tappenCopy.badge}
                </span>
              ) : null}
            </div>
            <p className="whitespace-pre-line font-text text-base leading-7 text-mio-ink-muted">
              {getProjectDescription(selectedProject)}
            </p>
            {isTappenProject(selectedProject) ? (
              <TappenActionLinks variant="text" />
            ) : selectedProject.url ? (
              <Link
                className="mt-2 inline-flex w-fit items-center gap-2 font-subhead text-lg uppercase tracking-wide text-mio-ink underline decoration-mio-border underline-offset-4 transition-colors duration-mio hover:text-mio-accent"
                href={selectedProject.url}
                target="_blank"
                rel="noreferrer"
              >
                Open project
                <ArrowTopRightOnSquareIcon className="size-5" />
              </Link>
            ) : null}
          </>
        </aside>
      ) : null}
    </div>
  );
}

function normalizeImage(project: Project) {
  const image = project.image?.trim() ?? "";

  if (image.length > 0) return image;

  return fallbackImage;
}

function getProjectDescription(project: Project) {
  const description = project.content?.trim() ?? "";

  if (description.length > 0) return description;

  return "No project description is available yet.";
}
