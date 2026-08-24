import Seo from "@/components/Seo";
import { SiteShell } from "@/components/SiteShell";
import { SectionHeader } from "@/components/SectionHeader";
import { PrimaryButton } from "@/components/PrimaryButton";
import { Link } from "wouter";
import { ArrowRight, Camera } from "lucide-react";

type GalleryItem = {
  src: string;
  alt: string;
  caption: string;
  tall?: boolean;
};

const GALLERY_ITEMS: GalleryItem[] = [
  {
    src: "https://images.unsplash.com/photo-1486262715619-67b85e0b08d3?w=900&q=80&auto=format&fit=crop",
    alt: "Car engine bay during inspection",
    caption: "Engine diagnostics",
  },
  {
    src: "https://images.unsplash.com/photo-1487754180451-c456f719a1fc?w=900&q=80&auto=format&fit=crop",
    alt: "Technician working on a car",
    caption: "Hands-on expertise",
    tall: true,
  },
  {
    src: "https://images.unsplash.com/photo-1503376780353-7e6692767b70?w=900&q=80&auto=format&fit=crop",
    alt: "Sports car with premium finish",
    caption: "Showroom finish",
  },
  {
    src: "https://images.unsplash.com/photo-1552519507-da3b142c6e3d?w=900&q=80&auto=format&fit=crop",
    alt: "Red car after a fresh paint job",
    caption: "Paint & refinishing",
  },
  {
    src: "https://images.unsplash.com/photo-1542362567-b07e54358753?w=900&q=80&auto=format&fit=crop",
    alt: "Sedan front view in the workshop",
    caption: "Ready for delivery",
  },
  {
    src: "https://images.unsplash.com/photo-1553440569-bcc63803a83d?w=900&q=80&auto=format&fit=crop",
    alt: "Sports car side profile",
    caption: "Detail-oriented care",
    tall: true,
  },
];

export default function Gallery() {
  return (
    <SiteShell>
      <Seo
        title="Gallery — New Motor Land"
        description="A look inside New Motor Land: our workshop, our workmanship, and the cars we service and modify."
        urlPath="/gallery"
      />

      <section className="container-shell pt-12 sm:pt-16">
        <div className="rounded-3xl border border-border/70 bg-card p-8 shadow-soft sm:p-10">
          <div className="inline-flex items-center gap-2 rounded-full border border-border/70 bg-muted/40 px-3 py-1 text-xs font-semibold text-foreground/80">
            <Camera className="h-4 w-4 text-primary" />
            Inside the workshop
          </div>
          <h1
            className="mt-4 text-balance text-4xl font-bold sm:text-5xl"
            data-testid="gallery-title"
          >
            Work we're proud to put our name on
          </h1>
          <p className="mt-4 max-w-2xl text-balance text-base leading-relaxed text-muted-foreground sm:text-lg">
            A glimpse of the cars we service, modify, and hand back with a
            finish worth photographing. Visit us to see today's projects in
            person.
          </p>
        </div>
      </section>

      <section className="container-shell mt-10 sm:mt-12 mb-16">
        <div className="grid auto-rows-[220px] grid-cols-2 gap-4 lg:grid-cols-3">
          {GALLERY_ITEMS.map((item) => (
            <figure
              key={item.src}
              className={`group relative overflow-hidden rounded-2xl border border-border/70 shadow-sm shadow-black/5 ${
                item.tall ? "row-span-2" : ""
              }`}
              data-testid={`gallery-item-${item.caption}`}
            >
              <img
                src={item.src}
                alt={item.alt}
                loading="lazy"
                className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent opacity-80 transition-opacity duration-300 group-hover:opacity-95" />
              <figcaption className="absolute bottom-0 left-0 right-0 p-4 text-sm font-bold text-white drop-shadow">
                {item.caption}
              </figcaption>
            </figure>
          ))}
        </div>

        <div className="mt-12 flex flex-col items-center gap-4 rounded-3xl border border-border/70 bg-gradient-to-br from-primary/12 via-background to-background p-8 text-center shadow-soft sm:p-10">
          <div className="text-2xl font-bold sm:text-3xl">
            Want your car looking like this?
          </div>
          <p className="max-w-xl text-sm leading-relaxed text-muted-foreground sm:text-base">
            Book a slot for servicing, bodywork, or modifications—we'll take
            care of the rest.
          </p>
          <Link href="/booking">
            <PrimaryButton size="lg" className="group" onClick={() => {}}>
              Book your slot
              <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" />
            </PrimaryButton>
          </Link>
        </div>
      </section>
    </SiteShell>
  );
}
