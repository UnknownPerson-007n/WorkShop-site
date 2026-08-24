import { Link, useLocation } from "wouter";
import { useEffect, useMemo, useState } from "react";
import { Menu, X, ArrowRight, Shield, PhoneCall } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";
import { BrandMark, BrandName } from "@/components/Brand";
import { PrimaryButton } from "@/components/PrimaryButton";
import {
  WhatsAppButton,
  WORKSHOP_PHONE_DISPLAY,
} from "@/components/ContactInfo";

const nav = [
  { href: "/", label: "Home" },
  { href: "/services", label: "Services" },
  { href: "/gallery", label: "Gallery" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
  { href: "/track", label: "Track Booking" },
];

function NavLink({
  href,
  label,
  onClick,
}: {
  href: string;
  label: string;
  onClick?: () => void;
}) {
  const [location] = useLocation();
  const active = location === href;

  return (
    <Link
      href={href}
      onClick={onClick}
      className={cn(
        "relative rounded-xl px-3 py-2 text-sm font-semibold transition-all duration-200 ring-focus",
        "text-foreground/80 hover:text-foreground hover:bg-muted/60",
        active && "text-foreground bg-muted/70",
      )}
      data-testid={`nav-${label.toLowerCase()}`}
    >
      <span>{label}</span>
      {active ? (
        <span className="absolute inset-x-3 -bottom-0.5 h-px bg-gradient-to-r from-transparent via-primary/70 to-transparent" />
      ) : null}
    </Link>
  );
}

export function SiteShell({ children }: { children: React.ReactNode }) {
  const [location] = useLocation();
  const [open, setOpen] = useState(false);

  useEffect(() => setOpen(false), [location]);

  const ctaHref = useMemo(() => "/booking", []);

  return (
    <div className="min-h-screen bg-background text-foreground">
      <div className="hero-mesh grain-overlay">
        <header className="sticky top-0 z-50">
          <div className="glass">
            <div className="container-shell">
              <div className="flex h-16 items-center justify-between">
                <Link
                  href="/"
                  className="group flex items-center gap-3"
                  data-testid="brand"
                >
                  <BrandMark className="transition-transform duration-200 group-hover:rotate-[-6deg] group-hover:scale-[1.03]" />
                  <BrandName className="hidden sm:block" />
                  <span className="sr-only">New Motor Land</span>
                </Link>

                <nav
                  className="hidden md:flex items-center gap-1"
                  aria-label="Primary"
                >
                  {nav.map((i) => (
                    <NavLink key={i.href} href={i.href} label={i.label} />
                  ))}
                </nav>

                <div className="hidden md:flex items-center gap-2">
                  <div className="hidden lg:flex items-center gap-2 rounded-xl border border-border/70 bg-background/60 px-3 py-2">
                    <PhoneCall className="h-4 w-4 text-primary" />
                    <span className="text-sm font-semibold">
                      {WORKSHOP_PHONE_DISPLAY}
                    </span>
                  </div>
                  <Link href={ctaHref}>
                    <PrimaryButton
                      size="sm"
                      className="group"
                      onClick={() => {}}
                      data-testid="nav-cta"
                    >
                      Book Now
                      <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" />
                    </PrimaryButton>
                  </Link>
                </div>

                <button
                  className={cn(
                    "md:hidden inline-flex items-center justify-center rounded-xl border border-border/70 bg-background/70 p-2.5",
                    "shadow-sm shadow-black/5 hover:shadow-md hover:bg-background transition-all duration-200 ring-focus",
                  )}
                  onClick={() => setOpen((v) => !v)}
                  aria-label={open ? "Close menu" : "Open menu"}
                  data-testid="mobile-menu-button"
                >
                  {open ? (
                    <X className="h-5 w-5" />
                  ) : (
                    <Menu className="h-5 w-5" />
                  )}
                </button>
              </div>
            </div>

            <AnimatePresence>
              {open ? (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.25, ease: "easeOut" }}
                  className="md:hidden border-t border-border/70"
                >
                  <div className="container-shell py-3">
                    <div className="grid gap-1">
                      {nav.map((i) => (
                        <NavLink
                          key={i.href}
                          href={i.href}
                          label={i.label}
                          onClick={() => setOpen(false)}
                        />
                      ))}
                      <div className="pt-2">
                        <Link href={ctaHref} className="block">
                          <PrimaryButton
                            size="md"
                            className="w-full"
                            onClick={() => setOpen(false)}
                            data-testid="mobile-cta"
                          >
                            Book Service Now
                            <ArrowRight className="h-4 w-4" />
                          </PrimaryButton>
                        </Link>
                      </div>
                    </div>
                  </div>
                </motion.div>
              ) : null}
            </AnimatePresence>
          </div>
        </header>

        <main>{children}</main>

        <WhatsAppButton />

        <footer className="mt-16 border-t border-border/70 bg-background">
          <div className="container-shell py-12">
            <div className="grid gap-10 md:grid-cols-12">
              <div className="md:col-span-5">
                <div className="flex items-center gap-3">
                  <BrandMark />
                  <div>
                    <div className="text-lg font-bold">New Motor Land</div>
                    <div className="text-sm text-muted-foreground">
                      Premium workshop care, delivered with precision.
                    </div>
                  </div>
                </div>
                <p className="mt-4 max-w-md text-sm leading-relaxed text-muted-foreground">
                  Survey of India Colony, Siddhi Vinayak Nagar, Madhapur,
                  Hyderabad - 500081
                </p>

                <div className="mt-5 flex flex-wrap gap-2">
                  <span className="inline-flex items-center gap-2 rounded-full border border-border/70 bg-muted/40 px-3 py-1 text-xs font-semibold text-foreground/80">
                    <Shield className="h-3.5 w-3.5 text-primary" />
                    Trusted Technicians
                  </span>
                  <span className="inline-flex items-center gap-2 rounded-full border border-border/70 bg-muted/40 px-3 py-1 text-xs font-semibold text-foreground/80">
                    <span className="h-1.5 w-1.5 rounded-full bg-primary" />
                    Mon–Sat 9:00 AM – 9:00 PM • Sunday closed
                  </span>
                </div>
              </div>

              <div className="md:col-span-3">
                <div className="text-sm font-bold">Quick Links</div>
                <div className="mt-3 grid gap-2 text-sm">
                  {nav.map((i) => (
                    <Link
                      key={i.href}
                      href={i.href}
                      className="text-muted-foreground hover:text-foreground transition-colors"
                      data-testid={`footer-${i.label.toLowerCase()}`}
                    >
                      {i.label}
                    </Link>
                  ))}
                </div>
              </div>

              <div className="md:col-span-4">
                <div className="text-sm font-bold">Services</div>
                <div className="mt-3 grid grid-cols-2 gap-2 text-sm text-muted-foreground">
                  {[
                    "Mechanical Service",
                    "AC Service",
                    "Denting",
                    "Painting",
                    "Brake Inspection",
                    "Oil Change",
                    "Battery Check",
                    "Wheel Alignment",
                    "Car Modification",
                  ].map((s) => (
                    <span
                      key={s}
                      className="hover:text-foreground transition-colors"
                    >
                      {s}
                    </span>
                  ))}
                </div>

                <div className="mt-6 flex items-center gap-2">
                  <Link href="/contact" className="flex-1">
                    <PrimaryButton
                      variant="outline"
                      className="w-full"
                      onClick={() => {}}
                      data-testid="footer-contact-cta"
                    >
                      Contact Us
                    </PrimaryButton>
                  </Link>
                  <Link href="/booking" className="flex-1">
                    <PrimaryButton
                      className="w-full"
                      onClick={() => {}}
                      data-testid="footer-booking-cta"
                    >
                      Book
                      <ArrowRight className="h-4 w-4" />
                    </PrimaryButton>
                  </Link>
                </div>
              </div>
            </div>

            <div className="mt-10 flex flex-col gap-2 border-t border-border/70 pt-6 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
              <div>
                © {new Date().getFullYear()} New Motor Land. All rights
                reserved.
              </div>
              <div className="flex items-center gap-3">
                <span className="rounded-full border border-border/70 bg-muted/40 px-3 py-1">
                  Quality-first
                </span>
                <span className="rounded-full border border-border/70 bg-muted/40 px-3 py-1">
                  Transparent pricing
                </span>
              </div>
            </div>
          </div>
        </footer>
      </div>
    </div>
  );
}
