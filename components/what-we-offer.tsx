"use client";

import type React from "react";

import { useRef } from "react";
import { motion, useInView } from "framer-motion";
import { Bot, GraduationCap, ShieldCheck, Wrench } from "lucide-react";
import { course } from "@/lib/course";

export default function WhatWeOffer() {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, amount: 0.2 });

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
        delayChildren: 0.3,
      },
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
    <section id="services" className="w-full py-20 bg-muted/30">
      <div className="container px-4 mx-auto">
        <motion.div
          ref={ref}
          initial="hidden"
          animate={isInView ? "visible" : "hidden"}
          variants={containerVariants}
          className="text-center mb-16"
        >
          <motion.div
            variants={itemVariants}
            className="inline-block px-3 py-1 mb-4 text-sm font-medium rounded-full bg-primary/10 text-primary"
          >
            WHAT WE DO
          </motion.div>
          <motion.h2
            variants={itemVariants}
            className="text-3xl md:text-4xl font-bold mb-4"
          >
            Education and automation for AI agents
          </motion.h2>
          <motion.p
            variants={itemVariants}
            className="max-w-2xl mx-auto text-muted-foreground"
          >
            Two halves of the same problem: getting an agent to work in
            production, and teaching your team to keep it working.
          </motion.p>
        </motion.div>

        <motion.div
          initial="hidden"
          animate={isInView ? "visible" : "hidden"}
          variants={containerVariants}
          className="grid grid-cols-1 md:grid-cols-2 gap-8"
        >
          <ServiceCard
            icon={<Bot className="w-10 h-10 text-primary" />}
            title="Agent automation"
            description="Agents that do the work: tool use, human approval gates, evals, monitoring and cost controls."
          />
          <ServiceCard
            icon={<GraduationCap className="w-10 h-10 text-primary" />}
            title="Team training"
            description="Cohort and private training on building production agents — the course covers harnesses, context engineering, MCP, evals and monitoring."
            href={course.url}
          />
          <ServiceCard
            icon={<ShieldCheck className="w-10 h-10 text-primary" />}
            title="Agent reliability review"
            description="An audit of an agent already in production: eval design, failure modes, guardrails, and what happens when the model is wrong."
          />
          <ServiceCard
            icon={<Wrench className="w-10 h-10 text-primary" />}
            title="Production builds"
            description="We build alongside your engineers until the agent runs in production."
          />
        </motion.div>
      </div>
    </section>
  );
}

function ServiceCard({
  icon,
  title,
  description,
  href,
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
  href?: string;
}) {
  const card = (
    <motion.div
      variants={{
        hidden: { opacity: 0, y: 20 },
        visible: {
          opacity: 1,
          y: 0,
          transition: { duration: 0.5, ease: "easeOut" },
        },
      }}
      whileHover={{ y: -5, transition: { duration: 0.2 } }}
      className="h-full bg-background rounded-xl p-6 shadow-sm border border-border hover:border-primary/20 transition-all duration-300"
    >
      <div className="mb-4 p-3 rounded-lg inline-block bg-primary/10">
        {icon}
      </div>
      <h3 className="text-xl font-semibold mb-2">{title}</h3>
      <p className="text-muted-foreground">{description}</p>
    </motion.div>
  );

  if (href) {
    return (
      <a href={href} target="_blank" rel="noopener noreferrer" className="block h-full">
        {card}
      </a>
    );
  }

  return card;
}
