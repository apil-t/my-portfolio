"use client";

import { MotionConfig, motion } from "framer-motion";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export function PortfolioMotion({ children }: { children: ReactNode }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}

export function Entrance({
  children,
  className,
  onMount = false,
}: {
  children: ReactNode;
  className?: string;
  onMount?: boolean;
}) {
  const visible = { opacity: 1, y: 0 };

  return (
    <motion.div
      className={cn("entrance", className)}
      initial={{ opacity: 0.85, y: 10 }}
      animate={onMount ? visible : undefined}
      whileInView={onMount ? undefined : visible}
      viewport={{ once: true, amount: "some" }}
      transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  );
}
