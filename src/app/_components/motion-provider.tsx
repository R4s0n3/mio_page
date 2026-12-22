"use client";

import { LazyMotion, MotionConfig, domAnimation } from "motion/react";

export default function MotionProvider({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <LazyMotion features={domAnimation} strict>
      <MotionConfig reducedMotion="user">{children}</MotionConfig>
    </LazyMotion>
  );
}
