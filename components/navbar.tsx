"use client"

import type React from "react"

import { useState, useEffect } from "react"
import Link from "next/link"
import { useTheme } from "next-themes"
import { AnimatePresence, motion } from "framer-motion"
import { Menu, Moon, Sun, X } from "lucide-react"
import { Button } from "@/components/ui/button"

export default function Navbar() {
  const [isScrolled, setIsScrolled] = useState(false)
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)
  const { theme, setTheme } = useTheme()

  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 10) {
        setIsScrolled(true)
      } else {
        setIsScrolled(false)
      }
    }

    window.addEventListener("scroll", handleScroll)
    return () => window.removeEventListener("scroll", handleScroll)
  }, [])

  const navVariants = {
    hidden: { opacity: 0, y: -20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: 0.5,
        ease: "easeInOut",
      },
    },
  }

  const mobileMenuVariants = {
    closed: {
      opacity: 0,
      x: "100%",
      transition: {
        duration: 0.5,
        ease: [0.22, 1, 0.36, 1],
      },
    },
    open: {
      opacity: 1,
      x: 0,
      transition: {
        duration: 0.5,
        ease: [0.22, 1, 0.36, 1],
      },
    },
  }

  return (
    <>
      <motion.header
        initial="hidden"
        animate="visible"
        variants={navVariants}
        className={`fixed top-0 left-0 right-0 z-50 w-full transition-all duration-300 backdrop-blur-md ${
          isScrolled
            ? "bg-background/80 shadow-sm py-3"
            : "bg-white border-b border-white/10 py-5 text-black"
        }`}
      >
        <div className="container flex items-center justify-between">
          <Link href="/" className="flex items-center space-x-2">
            <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} className="font-bold text-xl">
              Chaos Control AI
            </motion.div>
          </Link>

          <div className="hidden md:flex items-center space-x-8">
            <NavLinks isScrolled={isScrolled} />
            <div className="flex items-center space-x-4">
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
                aria-label="Toggle theme"
              >
                <Sun className="h-5 w-5 rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
                <Moon className="absolute h-5 w-5 rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
              </Button>
              <Button asChild className="bg-primary hover:bg-primary/90 text-primary-foreground">
                <a href="/#newsletter">Subscribe</a>
              </Button>
            </div>
          </div>

          <div className="flex md:hidden items-center space-x-4">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
              aria-label="Toggle theme"
            >
              <Sun className="h-5 w-5 rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
              <Moon className="absolute h-5 w-5 rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
            </Button>
            <Button variant="ghost" size="icon" onClick={() => setIsMobileMenuOpen(true)} aria-label="Open menu">
              <Menu className="h-6 w-6" />
            </Button>
          </div>
        </div>
      </motion.header>

      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div
            initial="closed"
            animate="open"
            exit="closed"
            variants={mobileMenuVariants}
            className="fixed inset-0 z-50 bg-background md:hidden"
          >
            <div className="flex flex-col h-full p-6">
              <div className="flex justify-between items-center">
                <Link href="/" className="flex items-center space-x-2">
                  <span className="font-bold text-xl">Chaos Control AI</span>
                </Link>
                <Button variant="ghost" size="icon" onClick={() => setIsMobileMenuOpen(false)} aria-label="Close menu">
                  <X className="h-6 w-6" />
                </Button>
              </div>
              <div className="flex flex-col space-y-8 mt-12">
                <MobileNavLinks closeMenu={() => setIsMobileMenuOpen(false)} />
                <Button asChild className="w-full">
                  <a href="/#newsletter">Subscribe</a>
                </Button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}

function NavLinks({ isScrolled }: { isScrolled: boolean }) {
  return (
    <nav className="flex items-center space-x-8">
      <NavLink href="/#course" isScrolled={isScrolled}>The course</NavLink>
      <NavLink href="/#services" isScrolled={isScrolled}>What we do</NavLink>
      <NavLink href="/blog" isScrolled={isScrolled}>Blog</NavLink>
      <NavLink href="/#testimonials" isScrolled={isScrolled}>Testimonials</NavLink>
      <NavLink href="/#contact" isScrolled={isScrolled}>Contact</NavLink>
    </nav>
  )
}

function MobileNavLinks({ closeMenu }: { closeMenu: () => void }) {
  return (
    <nav className="flex flex-col space-y-6">
      <MobileNavLink href="/#course" onClick={closeMenu}>
        The course
      </MobileNavLink>
      <MobileNavLink href="/#services" onClick={closeMenu}>
        What we do
      </MobileNavLink>
      <MobileNavLink href="/blog" onClick={closeMenu}>
        Blog
      </MobileNavLink>
      <MobileNavLink href="/#testimonials" onClick={closeMenu}>
        Testimonials
      </MobileNavLink>
      <MobileNavLink href="/#contact" onClick={closeMenu}>
        Contact
      </MobileNavLink>
    </nav>
  )
}

function NavLink({ href, children, isScrolled }: { href: string; children: React.ReactNode; isScrolled: boolean }) {
  return (
    <Link
      href={href}
      className={`relative font-medium transition-colors duration-200 hover:text-primary ${isScrolled ? 'text-foreground/70 hover:text-foreground' : 'text-black hover:text-primary'}`}
    >
      <span className="relative">
        {children}
        <motion.span
          className="absolute -bottom-1 left-0 w-0 h-0.5 bg-primary"
          whileHover={{ width: '100%' }}
          transition={{ duration: 0.3 }}
        />
      </span>
    </Link>
  )
}

function MobileNavLink({ href, onClick, children }: { href: string; onClick: () => void; children: React.ReactNode }) {
  return (
    <Link href={href} onClick={onClick} className="text-2xl font-medium">
      {children}
    </Link>
  )
}
