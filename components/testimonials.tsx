"use client"

import { useRef, useState } from "react"
import { motion, useInView, AnimatePresence } from "framer-motion"
import { ChevronLeft, ChevronRight, Quote } from "lucide-react"
import { Button } from "@/components/ui/button"

export default function Testimonials() {
  const ref = useRef(null)
  const isInView = useInView(ref, { once: true, amount: 0.2 })
  const [currentTestimonial, setCurrentTestimonial] = useState(0)

  const testimonials = [
    {
      quote:
        "Fantastic service, our website was designed with the help of this company and turned out wonderful. Everything was very detailed and included all the necessary information I wanted to include.\n\nThe process was very efficient, from communication to production. I highly recommend them to anyone wanting to create a website.",
      author: "Ann Wang",
      role: "Customer",
    },
    {
      quote:
        "I am grateful for your course, as it has equipped me with the essential knowledge I absolutely needed to bring my PoC GenAI project at my organization to production-ready level.",
      author: "Nataliya Portman",
      role: "Senior Data Scientist · CBC/Radio-Canada",
    },
    {
      quote:
        "Really enjoyed this session. Great balance of theory and practical examples, with plenty of insights that can be applied right away. Thanks, Skanda Vivek, for an engaging and valuable learning experience!",
      author: "Alfonso Leon Macedo",
      role: "Application Engineer, BlackRock",
    },
    {
      quote:
        "Great AI cohort training offered by Skanda and it is very helpful for business owners who want to implement AI for their domain.",
      author: "Mari",
      role: "CEO, Samatva Wealth Management LLC",
    },
  ]

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
        delayChildren: 0.3,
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

  const next = () => setCurrentTestimonial((i) => (i + 1) % testimonials.length)
  const prev = () => setCurrentTestimonial((i) => (i - 1 + testimonials.length) % testimonials.length)

  return (
    <section id="testimonials" className="w-full py-20">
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
            TESTIMONIALS
          </motion.div>
          <motion.h2 variants={itemVariants} className="text-3xl md:text-4xl font-bold mb-4">
            What clients and attendees say
          </motion.h2>
          <motion.p variants={itemVariants} className="max-w-2xl mx-auto text-muted-foreground">
            Quotes from course attendees and clients.
          </motion.p>
        </motion.div>

        <motion.div
          initial="hidden"
          animate={isInView ? "visible" : "hidden"}
          variants={containerVariants}
          className="max-w-4xl mx-auto relative"
        >
          <div className="absolute -top-10 left-0 opacity-10">
            <Quote className="w-20 h-20 text-primary" />
          </div>

          <div className="relative overflow-hidden min-h-[220px]">
            <AnimatePresence mode="wait">
              <motion.div
                key={currentTestimonial}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.35 }}
                className="text-center px-6"
              >
                <p className="text-xl md:text-2xl italic mb-8">"{testimonials[currentTestimonial].quote}"</p>
                <div>
                  <p className="font-semibold text-lg">{testimonials[currentTestimonial].author}</p>
                  <p className="text-muted-foreground">{testimonials[currentTestimonial].role}</p>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>

          {testimonials.length > 1 && (
            <div className="flex justify-center gap-4 mt-8">
              <Button variant="outline" size="icon" onClick={prev} aria-label="Previous testimonial">
                <ChevronLeft className="h-5 w-5" />
              </Button>
              <Button variant="outline" size="icon" onClick={next} aria-label="Next testimonial">
                <ChevronRight className="h-5 w-5" />
              </Button>
            </div>
          )}
        </motion.div>
      </div>
    </section>
  )
}
