"use client";

import { useRef } from "react";
import { motion, useInView } from "framer-motion";
import { ArrowUpRight, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { course } from "@/lib/course";

export default function Course() {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, amount: 0.2 });

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.1, delayChildren: 0.15 },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.5, ease: "easeOut" },
    },
  };

  return (
    <section id="course" className="w-full py-20 bg-background">
      <div className="container px-4 mx-auto">
        <motion.div
          ref={ref}
          initial="hidden"
          animate={isInView ? "visible" : "hidden"}
          variants={containerVariants}
          className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center"
        >
          <div>
            <motion.div
              variants={itemVariants}
              className="inline-block px-3 py-1 mb-4 text-sm font-medium rounded-full bg-primary/10 text-primary"
            >
              COURSE
            </motion.div>
            <motion.h2
              variants={itemVariants}
              className="text-3xl md:text-4xl font-bold mb-4"
            >
              {course.title}
            </motion.h2>
            <motion.p
              variants={itemVariants}
              className="text-lg font-medium mb-4"
            >
              {course.tagline}
            </motion.p>
            <motion.p
              variants={itemVariants}
              className="text-muted-foreground mb-8"
            >
              {course.description}
            </motion.p>
            <motion.div variants={itemVariants} className="flex flex-wrap items-center gap-4">
              <Button asChild size="lg">
                <a href={course.url} target="_blank" rel="noopener noreferrer">
                  See the course
                  <ArrowUpRight className="ml-1 h-4 w-4" />
                </a>
              </Button>
              <span className="text-sm text-muted-foreground">{course.details}</span>
            </motion.div>
          </div>

          <motion.div
            variants={itemVariants}
            className="rounded-xl border border-border bg-muted/30 p-6 md:p-8"
          >
            <p className="text-sm font-semibold uppercase tracking-wide text-muted-foreground mb-4">
              What you will learn
            </p>
            <ul className="space-y-3">
              {course.bullets.map((bullet) => (
                <li key={bullet} className="flex gap-3 text-sm md:text-base">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                  <span>{bullet}</span>
                </li>
              ))}
            </ul>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}
