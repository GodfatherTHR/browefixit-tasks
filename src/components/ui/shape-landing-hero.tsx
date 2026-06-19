"use client";

import { motion } from "framer-motion";
import type { Variants } from "framer-motion";
import { Circle } from "lucide-react";
import { ReactNode } from "react";
import { cn } from "@/lib/utils";
import ShaderBackground from "@/components/ui/shader-background";

function ElegantShape({
  className,
  delay = 0,
  width = 400,
  height = 100,
  rotate = 0,
  gradient = "from-white/[0.08]",
}: {
  className?: string;
  delay?: number;
  width?: number;
  height?: number;
  rotate?: number;
  gradient?: string;
}) {
  return (
    <motion.div
      initial={{
        opacity: 0,
        y: -150,
        rotate: rotate - 15,
      }}
      animate={{
        opacity: 1,
        y: 0,
        rotate,
      }}
      transition={{
        duration: 2.4,
        delay,
        ease: [0.23, 0.86, 0.39, 0.96],
        opacity: { duration: 1.2 },
      }}
      className={cn("absolute", className)}
    >
      <motion.div
        animate={{
          y: [0, 15, 0],
        }}
        transition={{
          duration: 12,
          repeat: Number.POSITIVE_INFINITY,
          ease: "easeInOut",
        }}
        style={{
          width,
          height,
        }}
        className="relative"
      >
        <div
          className={cn(
            "absolute inset-0 rounded-full",
            "bg-gradient-to-r to-transparent",
            gradient,
            "backdrop-blur-[2px] border-2 border-white/[0.12]",
            "shadow-[0_8px_32px_0_rgba(255,77,31,0.16)]",
            "after:absolute after:inset-0 after:rounded-full",
            "after:bg-[radial-gradient(circle_at_50%_50%,rgba(255,255,255,0.18),transparent_70%)]"
          )}
        />
      </motion.div>
    </motion.div>
  );
}

export function HeroGeometric({
  badge = "Built for the Browefixit team",
  title1 = "See exactly how far",
  title2 = "each department has come",
  description,
  actions,
}: {
  badge?: string;
  title1?: string;
  title2?: string;
  description?: ReactNode;
  actions?: ReactNode;
}) {
  const fadeUpVariants: Variants = {
    hidden: { opacity: 0, y: 30 },
    visible: (i: number) => ({
      opacity: 1,
      y: 0,
      transition: {
        duration: 1,
        delay: 0.35 + i * 0.18,
        ease: [0.25, 0.4, 0.25, 1] as const,
      },
    }),
  };

  return (
    <section className="relative min-h-[calc(100vh-4rem)] w-full flex items-center justify-center overflow-hidden bg-[#030303]">
      {/* Animated WebGL shader background */}
      <ShaderBackground className="absolute inset-0 w-full h-full z-0" />

      <div className="absolute inset-0 overflow-hidden z-[1]">
        <ElegantShape
          delay={0.3}
          width={620}
          height={140}
          rotate={12}
          gradient="from-brand-500/[0.22]"
          className="left-[-20%] top-[16%] sm:left-[-10%] md:left-[-5%] md:top-[20%]"
        />
        <ElegantShape
          delay={0.5}
          width={520}
          height={120}
          rotate={-15}
          gradient="from-white/[0.10]"
          className="right-[-24%] top-[70%] sm:right-[-10%] md:right-[0%] md:top-[75%]"
        />
        <ElegantShape
          delay={0.4}
          width={320}
          height={82}
          rotate={-8}
          gradient="from-brand-300/[0.18]"
          className="left-[2%] bottom-[7%] md:left-[10%] md:bottom-[10%]"
        />
        <ElegantShape
          delay={0.6}
          width={220}
          height={60}
          rotate={20}
          gradient="from-brand-600/[0.18]"
          className="right-[10%] top-[11%] md:right-[20%] md:top-[15%]"
        />
        <ElegantShape
          delay={0.7}
          width={160}
          height={42}
          rotate={-25}
          gradient="from-white/[0.12]"
          className="left-[18%] top-[6%] md:left-[25%] md:top-[10%]"
        />
      </div>

      <div className="relative z-10 mx-auto w-full max-w-6xl px-4 py-20 sm:px-6">
        <div className="mx-auto max-w-4xl text-center">
          <motion.div
            custom={0}
            variants={fadeUpVariants}
            initial="hidden"
            animate="visible"
            className="mb-8 inline-flex items-center gap-2 rounded-full border border-brand-500/30 bg-white/[0.03] px-3 py-1 md:mb-12"
          >
            <Circle className="h-2 w-2 fill-brand-500/90 text-brand-500/90" />
            <span className="text-sm tracking-wide text-white/65">{badge}</span>
          </motion.div>

          <motion.div
            custom={1}
            variants={fadeUpVariants}
            initial="hidden"
            animate="visible"
          >
            <h1 className="mb-6 text-4xl font-bold tracking-tight sm:text-6xl md:mb-8 md:text-8xl">
              <span className="bg-gradient-to-b from-white to-white/80 bg-clip-text text-transparent">
                {title1}
              </span>
              <br />
              <span className="bg-gradient-to-r from-brand-300 via-white/90 to-brand-500 bg-clip-text text-transparent">
                {title2}
              </span>
            </h1>
          </motion.div>

          {description && (
            <motion.div
              custom={2}
              variants={fadeUpVariants}
              initial="hidden"
              animate="visible"
              className="mx-auto mb-8 max-w-2xl px-2 text-base font-light leading-relaxed tracking-wide text-white/55 sm:text-lg md:text-xl"
            >
              {description}
            </motion.div>
          )}

          {actions && (
            <motion.div
              custom={3}
              variants={fadeUpVariants}
              initial="hidden"
              animate="visible"
              className="flex flex-wrap items-center justify-center gap-3"
            >
              {actions}
            </motion.div>
          )}
        </div>
      </div>

      <div className="pointer-events-none absolute inset-0 z-[5] bg-gradient-to-t from-[#030303] via-transparent to-[#030303]/80" />
    </section>
  );
}
