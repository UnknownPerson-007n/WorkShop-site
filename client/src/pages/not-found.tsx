import { Link } from "wouter";
import Seo from "@/components/Seo";
import { SiteShell } from "@/components/SiteShell";
import { PrimaryButton } from "@/components/PrimaryButton";
import { AlertTriangle, ArrowRight, Home } from "lucide-react";

export default function NotFound() {
  return (
    <SiteShell>
      <Seo
        title="Page not found — New Motor Land"
        description="The page you're looking for doesn't exist. Return to the New Motor Land homepage."
      />
      <div className="container-shell py-16 sm:py-20">
        <div className="mx-auto max-w-2xl rounded-3xl border border-border/70 bg-card p-10 text-center shadow-soft">
          <div className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-destructive/10 ring-1 ring-destructive/20">
            <AlertTriangle className="h-7 w-7 text-destructive" />
          </div>
          <h1 className="mt-5 text-3xl font-bold sm:text-4xl" data-testid="notfound-title">
            Page not found
          </h1>
          <p className="mt-3 text-sm text-muted-foreground sm:text-base" data-testid="notfound-subtitle">
            The page you requested doesn’t exist or may have moved.
          </p>

          <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:justify-center">
            <Link href="/" className="w-full sm:w-auto">
              <PrimaryButton className="w-full sm:w-auto" onClick={() => {}} data-testid="notfound-home">
                <Home className="h-4 w-4" />
                Go Home
              </PrimaryButton>
            </Link>
            <Link href="/booking" className="w-full sm:w-auto">
              <PrimaryButton
                variant="outline"
                className="w-full sm:w-auto group"
                onClick={() => {}}
                data-testid="notfound-booking"
              >
                Book Service
                <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" />
              </PrimaryButton>
            </Link>
          </div>
        </div>
      </div>
    </SiteShell>
  );
}
