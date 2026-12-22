"use client";
import {
  ArrowTopRightOnSquareIcon,
  InformationCircleIcon,
} from "@heroicons/react/24/solid";
import { m } from "motion/react";
import FallbackImage from "./fallback-image";

export type ProjectItemProps = {
  id: number;
  name: string;
  url: string | null;
  image: string;
  badge?: string;
  isSelected?: boolean;
  onSelect?: () => void;
};

export default function ProjectItem(project: ProjectItemProps) {
  const Icon = project.onSelect
    ? InformationCircleIcon
    : ArrowTopRightOnSquareIcon;

  const handleClick = () => {
    if (project.onSelect) {
      project.onSelect();
      return;
    }

    window.open(project.url ?? "https://www.miomideal.com", "_blank");
  };

  return (
    <m.button
      type="button"
      onClick={handleClick}
      aria-pressed={project.onSelect ? project.isSelected : undefined}
      whileHover={{ y: -2 }}
      whileFocus={{ y: -2 }}
      transition={{ duration: 0.18, ease: [0.2, 0.8, 0.2, 1] }}
      className={`holo-foil group relative flex aspect-video w-full cursor-pointer flex-row-reverse items-center justify-between rounded-card border bg-mio-surface-1 p-4 text-left font-subhead text-2xl transition-colors duration-mio hover:text-mio-accent-ink ${
        project.isSelected
          ? "border-mio-accent text-mio-accent-ink"
          : "border-mio-border text-mio-ink"
      }`}
      onPointerMove={(event) => {
        const rect = event.currentTarget.getBoundingClientRect();
        event.currentTarget.style.setProperty(
          "--holo-x",
          `${((event.clientX - rect.left) / rect.width) * 100}%`,
        );
        event.currentTarget.style.setProperty(
          "--holo-y",
          `${((event.clientY - rect.top) / rect.height) * 100}%`,
        );
      }}
    >
      {project.badge ? (
        <span className="holo-badge absolute left-3 top-3 z-30 rounded-full border border-[color-mix(in_srgb,var(--mio-accent)_50%,transparent)] px-2 py-1 font-text text-[11px] uppercase leading-none tracking-wide text-mio-accent-ink">
          {project.badge}
        </span>
      ) : null}
      <h3 className="min-w-0 break-words pr-8 text-right leading-none">
        {project.name}
      </h3>
      <Icon className="absolute bottom-4 right-4 z-30 size-6 text-mio-ink-whisper transition-colors duration-mio group-hover:text-mio-accent" />
      <div className="relative size-14">
        <FallbackImage
          className="size-full object-contain"
          sizes="14rem"
          fill
          alt={project.name}
          src={project.image}
        />
      </div>
    </m.button>
  );
}
