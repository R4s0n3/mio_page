"use client";

import { type PointerEvent, type ReactNode } from "react";

type HoloFoilProps = {
  children: ReactNode;
  className?: string;
};

export default function HoloFoil({ children, className = "" }: HoloFoilProps) {
  function onPointerMove(event: PointerEvent<HTMLDivElement>) {
    const rect = event.currentTarget.getBoundingClientRect();
    const x = ((event.clientX - rect.left) / rect.width) * 100;
    const y = ((event.clientY - rect.top) / rect.height) * 100;
    event.currentTarget.style.setProperty("--holo-x", `${x}%`);
    event.currentTarget.style.setProperty("--holo-y", `${y}%`);
  }

  return (
    <div className={`holo-foil ${className}`} onPointerMove={onPointerMove}>
      {children}
    </div>
  );
}
