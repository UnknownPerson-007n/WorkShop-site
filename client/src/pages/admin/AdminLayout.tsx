import Seo from "@/components/Seo";
import { SiteShell } from "@/components/SiteShell";
import { Link, useLocation } from "wouter";
import { cn } from "@/lib/utils";
import { PrimaryButton } from "@/components/PrimaryButton";
import { CalendarCheck2, Inbox, ArrowLeft, LogOut, LayoutDashboard, PhoneCall } from "lucide-react";
import { useAdminAuth } from "@/hooks/use-admin-auth";

const items = [
  { href: "/admin", label: "Dashboard", Icon: LayoutDashboard },
  { href: "/admin/bookings", label: "Bookings", Icon: CalendarCheck2 },
  { href: "/admin/contacts", label: "Contacts", Icon: Inbox },
];

export default function AdminLayout({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children: React.ReactNode;
}) {
  const [location, setLocation] = useLocation();
  const { logout } = useAdminAuth();

  const handleLogout = () => {
    logout();
    setLocation("/admin/login");
  };

  return (
    <SiteShell>
      <Seo
        title={`${title} — Admin • New Motor Land`}
        description={description}
      />

      <div className="container-shell pt-10 sm:pt-12">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
          <div className="space-y-2">
            <Link
              href="/"
              className="inline-flex items-center gap-2 text-sm font-semibold text-muted-foreground hover:text-foreground transition-colors"
              data-testid="admin-back-home"
            >
              <ArrowLeft className="h-4 w-4" />
              Back to site
            </Link>
            <h1
              className="text-3xl font-bold sm:text-4xl"
              data-testid="admin-title"
            >
              {title}
            </h1>
            <p className="max-w-2xl text-sm text-muted-foreground sm:text-base">
              {description}
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            {items.map((i) => {
              const active = location === i.href;
              return (
                <Link
                  key={i.href}
                  href={i.href}
                  className={cn(
                    "inline-flex items-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-semibold transition-all duration-200 ring-focus",
                    active
                      ? "border-primary/25 bg-primary/10 text-foreground shadow-sm shadow-primary/10"
                      : "border-border/70 bg-background/70 text-foreground/80 hover:bg-muted/50 hover:text-foreground hover:-translate-y-0.5",
                  )}
                  onClick={() => {}}
                  data-testid={`admin-nav-${i.label.toLowerCase()}`}
                >
                  <i.Icon className="h-4 w-4 text-primary" />
                  {i.label}
                </Link>
              );
            })}
            <a
              href="https://wa.me/919642743070"
              target="_blank"
              rel="noopener noreferrer"
              className={cn(
                "hidden xl:inline-flex items-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-semibold transition-all duration-200 ring-focus",
                "border-border/70 bg-background/70 text-foreground/80 hover:bg-muted/50 hover:text-foreground hover:-translate-y-0.5",
              )}
              data-testid="admin-nav-whatsapp"
            >
              <PhoneCall className="h-4 w-4 text-primary" />
              WhatsApp
            </a>
            <PrimaryButton
              variant="outline"
              onClick={handleLogout}
              data-testid="admin-logout"
              className="gap-2"
            >
              <LogOut className="h-4 w-4" />
              Logout
            </PrimaryButton>
          </div>
        </div>

        <div className="mt-8">{children}</div>
      </div>
    </SiteShell>
  );
}
