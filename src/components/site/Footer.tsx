import { Activity, Github, Linkedin, Mail, MapPin, Phone, Twitter } from "lucide-react";

export function Footer() {
  const scrollTo = (href: string) =>
    document.querySelector(href)?.scrollIntoView({ behavior: "smooth" });

  return (
    <footer id="contact" className="border-t border-border bg-card">
      <div className="mx-auto grid max-w-7xl gap-10 px-5 py-16 md:grid-cols-4">
        <div className="md:col-span-1">
          <div className="flex items-center gap-2.5">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-primary shadow-glow">
              <Activity className="h-5 w-5 text-primary-foreground" strokeWidth={2.5} />
            </span>
            <span className="font-display text-lg font-bold text-foreground">
              PulmoScan<span className="text-primary"> AI</span>
            </span>
          </div>
          <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
            An AI-powered chest X-ray screening aid built to support clinicians and accelerate
            early lung disease detection.
          </p>
          <div className="mt-5 flex gap-2">
            {[Twitter, Linkedin, Github, Mail].map((Icon, i) => (
              <a
                key={i}
                href="#"
                aria-label="Social link"
                className="flex h-9 w-9 items-center justify-center rounded-lg bg-secondary text-secondary-foreground transition-colors hover:bg-gradient-primary hover:text-primary-foreground"
              >
                <Icon className="h-4 w-4" />
              </a>
            ))}
          </div>
        </div>

        <div>
          <h4 className="font-display text-sm font-bold uppercase tracking-wider text-foreground">Quick Links</h4>
          <ul className="mt-4 space-y-2.5 text-sm text-muted-foreground">
            {[
              { l: "Home", h: "#home" },
              { l: "About", h: "#about" },
              { l: "Features", h: "#features" },
              { l: "How It Works", h: "#how-it-works" },
              { l: "Upload X-Ray", h: "#upload" },
            ].map((x) => (
              <li key={x.h}>
                <button onClick={() => scrollTo(x.h)} className="transition-colors hover:text-primary">
                  {x.l}
                </button>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h4 className="font-display text-sm font-bold uppercase tracking-wider text-foreground">Resources</h4>
          <ul className="mt-4 space-y-2.5 text-sm text-muted-foreground">
            <li><a href="#" className="hover:text-primary">Documentation</a></li>
            <li><a href="#" className="hover:text-primary">Privacy Policy</a></li>
            <li><a href="#" className="hover:text-primary">Terms of Use</a></li>
            <li><a href="#" className="hover:text-primary">Medical Disclaimer</a></li>
          </ul>
        </div>

        <div>
          <h4 className="font-display text-sm font-bold uppercase tracking-wider text-foreground">Contact</h4>
          <ul className="mt-4 space-y-3 text-sm text-muted-foreground">
            <li className="flex items-start gap-2.5"><Mail className="mt-0.5 h-4 w-4 text-primary" /> hello@pulmoscan.ai</li>
            <li className="flex items-start gap-2.5"><Phone className="mt-0.5 h-4 w-4 text-primary" /> +1 (555) 010-2040</li>
            <li className="flex items-start gap-2.5"><MapPin className="mt-0.5 h-4 w-4 text-primary" /> 100 Health Sciences Way, Boston, MA</li>
          </ul>
        </div>
      </div>

      <div className="border-t border-border">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-2 px-5 py-5 text-center text-xs text-muted-foreground sm:flex-row sm:text-left">
          <p>© {new Date().getFullYear()} PulmoScan AI. All rights reserved.</p>
          <p>For research & screening support only — not a medical diagnosis.</p>
        </div>
      </div>
    </footer>
  );
}
