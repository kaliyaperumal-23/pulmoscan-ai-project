import { createFileRoute } from "@tanstack/react-router";
import { Navbar } from "@/components/site/Navbar";
import { Hero } from "@/components/site/Hero";
import { About } from "@/components/site/About";
import { Features } from "@/components/site/Features";
import { UploadSection } from "@/components/site/UploadSection";
import { Footer } from "@/components/site/Footer";
import { ScrollProgress, BackToTop } from "@/components/site/ScrollUtils";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "PulmoScan AI — AI-Powered Lung Disease Detection" },
      {
        name: "description",
        content:
          "Upload a chest X-ray and get an instant AI assessment of whether the lungs appear normal or abnormal, with a confidence score. A fast screening aid for healthcare.",
      },
      { property: "og:title", content: "PulmoScan AI — AI-Powered Lung Disease Detection" },
      {
        property: "og:description",
        content:
          "Instant AI chest X-ray screening: Normal vs Abnormal with confidence scores. A supportive tool for clinicians.",
      },
    ],
  }),
  component: Index,
});

function Index() {
  return (
    <div className="min-h-screen bg-background">
      <ScrollProgress />
      <Navbar />
      <main>
        <Hero />
        <About />
        <Features />
        <UploadSection />
      </main>
      <Footer />
      <BackToTop />
    </div>
  );
}
