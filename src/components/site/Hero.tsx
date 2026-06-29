import { ArrowRight, ScanLine, ShieldCheck, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Particles } from "./Particles";
import heroBg from "@/assets/hero-bg.jpg";

export function Hero() {
  const scrollTo = (href: string) =>
    document.querySelector(href)?.scrollIntoView({ behavior: "smooth" });

  return (
    <section id="home" className="relative flex min-h-screen items-center overflow-hidden bg-gradient-hero">
      <div
        className="absolute inset-0 opacity-30 mix-blend-luminosity"
        style={{ backgroundImage: `url(${heroBg})`, backgroundSize: "cover", backgroundPosition: "center" }}
        aria-hidden="true"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-background/40 via-transparent to-transparent" aria-hidden="true" />
      <Particles />

      <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-5 py-32 lg:grid-cols-2">
        <div className="animate-fade-up">
          <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-1.5 text-xs font-semibold uppercase tracking-wider text-white backdrop-blur">
            <Sparkles className="h-3.5 w-3.5" /> AI-Powered Radiology Assistant
          </span>
          <h1 className="mt-6 font-display text-4xl font-extrabold leading-[1.05] tracking-tight text-white sm:text-5xl lg:text-6xl">
            AI-Powered Lung Disease Detection
          </h1>
          <p className="mt-5 max-w-xl text-base leading-relaxed text-white/85 sm:text-lg">
            Upload a chest X-ray and receive an instant AI assessment indicating whether the
            lungs appear <span className="font-semibold text-white">Normal</span> or{" "}
            <span className="font-semibold text-white">Abnormal</span>, complete with a confidence
            score. A fast screening aid built to support healthcare professionals.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Button
              size="lg"
              onClick={() => scrollTo("#upload")}
              className="group bg-white text-primary shadow-elegant hover:bg-white/90"
            >
              Upload X-Ray
              <ArrowRight className="ml-1.5 h-4 w-4 transition-transform group-hover:translate-x-1" />
            </Button>
            <Button
              size="lg"
              variant="outline"
              onClick={() => scrollTo("#how-it-works")}
              className="border-white/30 bg-white/10 text-white backdrop-blur hover:bg-white/20 hover:text-white"
            >
              How It Works
            </Button>
          </div>

          <div className="mt-10 flex flex-wrap gap-6 text-sm text-white/80">
            <span className="inline-flex items-center gap-2"><ScanLine className="h-4 w-4" /> Instant analysis</span>
            <span className="inline-flex items-center gap-2"><ShieldCheck className="h-4 w-4" /> Secure & private</span>
            <span className="inline-flex items-center gap-2"><Sparkles className="h-4 w-4" /> Deep learning</span>
          </div>
        </div>

        {/* Floating scan card */}
        <div className="relative hidden justify-self-end lg:block">
          <div className="glass-strong relative w-[340px] overflow-hidden rounded-3xl p-5 shadow-elegant animate-fade-up [animation-delay:150ms]">
            <div className="relative aspect-[3/4] overflow-hidden rounded-2xl bg-gradient-to-b from-slate-800 to-slate-900">
              <img src={heroBg} alt="Chest X-ray preview" className="h-full w-full object-cover opacity-80" />
              <div className="absolute inset-x-0 h-0.5 bg-primary-glow shadow-glow animate-scan" />
            </div>
            <div className="mt-4 flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground">AI Assessment</p>
                <p className="font-display text-lg font-bold text-foreground">Analyzing…</p>
              </div>
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-primary">
                <ScanLine className="h-5 w-5 text-primary-foreground" />
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
