import {
  Gauge,
  BrainCircuit,
  ShieldCheck,
  Zap,
  Percent,
  LayoutGrid,
  Upload,
  ScanSearch,
  FileCheck2,
} from "lucide-react";
import { Card } from "@/components/ui/card";

const FEATURES = [
  { icon: Gauge, title: "Fast Detection", body: "Results in seconds — no waiting, no queues. Upload and analyse instantly." },
  { icon: BrainCircuit, title: "Deep Learning Model", body: "Powered by advanced AI vision trained to recognise lung patterns." },
  { icon: ShieldCheck, title: "Secure Upload", body: "Images are processed privately and never stored on a public server." },
  { icon: Zap, title: "Instant Result", body: "Clear Normal / Abnormal output with an explanatory summary." },
  { icon: Percent, title: "Confidence Score", body: "Every prediction includes a transparent confidence percentage." },
  { icon: LayoutGrid, title: "Modern Interface", body: "A clean, responsive, accessible experience on any device." },
];

const STEPS = [
  { icon: Upload, title: "Upload", body: "Drag & drop or select a chest X-ray (JPG or PNG)." },
  { icon: ScanSearch, title: "Analyse", body: "Our AI preprocesses and evaluates the image." },
  { icon: FileCheck2, title: "Result", body: "Get a prediction, confidence score, and findings." },
];

export function Features() {
  return (
    <section id="features" className="relative bg-gradient-soft py-24">
      <div className="mx-auto max-w-7xl px-5">
        <div className="mx-auto max-w-2xl text-center">
          <span className="text-sm font-semibold uppercase tracking-widest text-primary">Features</span>
          <h2 className="mt-3 font-display text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
            Everything You Need For Confident Screening
          </h2>
        </div>

        <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map((f) => (
            <Card
              key={f.title}
              className="group relative overflow-hidden border-border/60 bg-card p-7 shadow-card transition-all duration-300 hover:-translate-y-2 hover:shadow-elegant"
            >
              <div className="absolute -right-8 -top-8 h-24 w-24 rounded-full bg-gradient-primary opacity-0 blur-2xl transition-opacity duration-300 group-hover:opacity-20" />
              <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/10 text-primary transition-all duration-300 group-hover:bg-gradient-primary group-hover:text-primary-foreground">
                <f.icon className="h-6 w-6" />
              </span>
              <h3 className="mt-5 font-display text-lg font-bold text-foreground">{f.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{f.body}</p>
            </Card>
          ))}
        </div>

        {/* How it works */}
        <div id="how-it-works" className="mt-24 scroll-mt-24">
          <div className="mx-auto max-w-2xl text-center">
            <span className="text-sm font-semibold uppercase tracking-widest text-primary">How It Works</span>
            <h2 className="mt-3 font-display text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
              Three Simple Steps
            </h2>
          </div>
          <div className="relative mt-14 grid gap-6 md:grid-cols-3">
            {STEPS.map((s, i) => (
              <Card key={s.title} className="relative border-border/60 bg-card p-7 text-center shadow-card">
                <span className="absolute -top-4 left-1/2 flex h-9 w-9 -translate-x-1/2 items-center justify-center rounded-full bg-gradient-primary font-display text-sm font-bold text-primary-foreground shadow-glow">
                  {i + 1}
                </span>
                <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                  <s.icon className="h-7 w-7" />
                </span>
                <h3 className="mt-4 font-display text-lg font-bold text-foreground">{s.title}</h3>
                <p className="mt-2 text-sm text-muted-foreground">{s.body}</p>
              </Card>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
