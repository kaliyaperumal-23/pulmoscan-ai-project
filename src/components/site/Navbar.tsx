import { useEffect, useState } from "react";
import { Activity, Menu, Moon, Sun, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useTheme } from "@/hooks/use-theme";
import { cn } from "@/lib/utils";

const LINKS = [
  { label: "Home", href: "#home" },
  { label: "About", href: "#about" },
  { label: "Features", href: "#features" },
  { label: "How It Works", href: "#how-it-works" },
  { label: "Contact", href: "#contact" },
];

export function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const { theme, toggleTheme } = useTheme();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 16);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const scrollTo = (href: string) => {
    setOpen(false);
    document.querySelector(href)?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-50 transition-all duration-300",
        scrolled ? "glass-strong shadow-card" : "bg-transparent",
      )}
    >
      <nav className="mx-auto flex max-w-7xl items-center justify-between px-5 py-3.5">
        <button
          onClick={() => scrollTo("#home")}
          className="flex items-center gap-2.5"
          aria-label="PulmoScan AI home"
        >
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-primary shadow-glow">
            <Activity className="h-5 w-5 text-primary-foreground" strokeWidth={2.5} />
          </span>
          <span
            className={cn(
              "font-display text-lg font-bold tracking-tight transition-colors",
              scrolled ? "text-foreground" : "text-white",
            )}
          >
            PulmoScan<span className="text-primary-glow"> AI</span>
          </span>
        </button>

        <div className="hidden items-center gap-1 md:flex">
          {LINKS.map((l) => (
            <button
              key={l.href}
              onClick={() => scrollTo(l.href)}
              className={cn(
                "rounded-lg px-3.5 py-2 text-sm font-medium transition-colors hover:bg-primary/10",
                scrolled ? "text-foreground/80 hover:text-primary" : "text-white/85 hover:text-white",
              )}
            >
              {l.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={toggleTheme}
            aria-label="Toggle theme"
            className={cn(
              "flex h-9 w-9 items-center justify-center rounded-lg transition-colors hover:bg-primary/10",
              scrolled ? "text-foreground" : "text-white",
            )}
          >
            {theme === "dark" ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
          </button>
          <Button
            onClick={() => scrollTo("#upload")}
            className="hidden bg-gradient-primary text-primary-foreground shadow-glow hover:opacity-90 md:inline-flex"
          >
            Upload X-Ray
          </Button>
          <button
            onClick={() => setOpen((v) => !v)}
            aria-label="Toggle menu"
            className={cn(
              "flex h-9 w-9 items-center justify-center rounded-lg md:hidden",
              scrolled ? "text-foreground" : "text-white",
            )}
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </nav>

      {open && (
        <div className="glass-strong border-t border-border px-5 py-3 md:hidden">
          {LINKS.map((l) => (
            <button
              key={l.href}
              onClick={() => scrollTo(l.href)}
              className="block w-full rounded-lg px-3 py-2.5 text-left text-sm font-medium text-foreground hover:bg-primary/10"
            >
              {l.label}
            </button>
          ))}
          <Button
            onClick={() => scrollTo("#upload")}
            className="mt-2 w-full bg-gradient-primary text-primary-foreground"
          >
            Upload X-Ray
          </Button>
        </div>
      )}
    </header>
  );
}
