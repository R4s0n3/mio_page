"use client";
import { api } from "@/trpc/react";
import ProjectItem from "./project-item";
import LoadingSpinner from "./loading-spinner";

export default function ProjectsGrid() {
  const { data: projects, isLoading } = api.project.getFeatured.useQuery();

  if (isLoading) return <LoadingSpinner />;

  return (
    <div className="flex w-full flex-col">
      <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {(projects ?? []).map((project) => {
          const actualImage = project.image ?? "/SVG/logo.svg";

          return (
            <ProjectItem
              key={project.id}
              {...project}
              image={actualImage === "" ? "/SVG/logo.svg" : actualImage}
            />
          );
        })}
      </div>
    </div>
  );
}
