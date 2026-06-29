import { Brain, HeartPulse, Stethoscope, Clock } from "lucide-react";
import { Card } from "@/components/ui/card";

const CARDS = [
  {
    icon: Stethoscope,
    title: "What Is Lung Disease Detection?",
    body: "Chest X-rays reveal patterns linked to conditions such as pneumonia, fluid build-up, and other abnormalities. AI helps surface those patterns quickly from a single image.",
  },
  {
    icon: Brain,
    title: "How AI Helps Radiologists",
    body: "Deep learning models act as a second set of eyes — flagging suspicious regions, reducing oversight, and helping clinicians prioritise the cases that need attention most.",
  },
  {
    icon: Clock,
    title: "The Power Of Early Detection",
    body: "Catching abnormalities early dramatically improves outcomes. Faster screening means faster intervention and better care for patients.",
  },
  {
    icon: HeartPulse,
    title: "A Supportive Tool",
    body: "This system is a screening aid designed to assist — never replace — qualified medical judgement. Every result should be reviewed by a healthcare professional.",
  },
];

export function About() {
  return (
    <section id="about" className="relative py-24">
      <div className="mx-auto max-w-7xl px-5">
        <div className="mx-auto max-w-2xl text-center">
          <span className="text-sm font-semibold uppercase tracking-widest text-primary">About</span>
          <h2 className="mt-3 font-display text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
            Understanding AI Lung Screening
          </h2>
          <p className="mt-4 text-muted-foreground">
            Combining medical imaging with modern artificial intelligence to make early lung
            assessment faster, more accessible, and more reliable.
          </p>
        </div>

        <div className="mt-14 grid gap-6 sm:grid-cols-2">
          {CARDS.map((c) => (
            <Card
              key={c.title}
              className="group border-border/60 bg-card p-7 shadow-card transition-all duration-300 hover:-translate-y-1.5 hover:shadow-elegant"
            >
              <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-primary shadow-glow transition-transform duration-300 group-hover:scale-110">
                <c.icon className="h-6 w-6 text-primary-foreground" />
              </span>
              <h3 className="mt-5 font-display text-lg font-bold text-foreground">{c.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{c.body}</p>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}
