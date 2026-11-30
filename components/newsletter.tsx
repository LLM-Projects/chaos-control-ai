"use client"

import { useRef } from "react"
import { motion, useInView } from "framer-motion"

export default function Newsletter() {
  const ref = useRef(null)
  const isInView = useInView(ref, { once: true, amount: 0.2 })

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
        delayChildren: 0.15,
      },
    },
  }

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.5, ease: "easeOut" },
    },
  }

  return (
    <section id="newsletter" className="w-full py-16 bg-black text-white border-t border-white/10">
      <div className="container px-4 mx-auto">
        <motion.div
          ref={ref}
          initial="hidden"
          animate={isInView ? "visible" : "hidden"}
          variants={containerVariants}
          className="flex flex-col items-center"
        >
          <motion.div
            variants={itemVariants}
            className="inline-block px-3 py-1 mb-4 text-sm font-medium rounded-full bg-primary/20 text-primary"
          >
            NEWSLETTER
          </motion.div>

          <motion.h2
            variants={itemVariants}
            className="text-3xl md:text-4xl font-bold mb-4 text-center"
          >
            Real-World AI
          </motion.h2>

          <motion.p
            variants={itemVariants}
            className="max-w-2xl mx-auto text-center text-white/70 mb-8"
          >
            Practical writing on shipping AI agents in production — architecture,
            failure modes, and what actually holds up when nobody is watching.
            Free, and no filler.
          </motion.p>

          <motion.div
            variants={itemVariants}
            className="w-full rounded-xl overflow-hidden bg-white shadow-lg shadow-black/40"
            style={{ maxWidth: "480px" }}
          >
            <iframe
              src="https://skandavivek.substack.com/embed"
              title="Subscribe to Real-World AI on Substack"
              width="480"
              height="320"
              style={{ border: 0, background: "white", display: "block", width: "100%", height: "320px" }}
              frameBorder="0"
              scrolling="no"
              loading="lazy"
            />
          </motion.div>

          <motion.p variants={itemVariants} className="mt-4 text-sm text-white/40">
            Hosted on Substack. Unsubscribe any time.
          </motion.p>
        </motion.div>
      </div>
    </section>
  )
}
