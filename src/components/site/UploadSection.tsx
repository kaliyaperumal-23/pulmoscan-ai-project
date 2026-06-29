import { useCallback, useEffect, useRef, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import jsPDF from "jspdf";
import {
  AlertTriangle,
  CheckCircle2,
  Download,
  FileImage,
  History,
  Loader2,
  Trash2,
  UploadCloud,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { cn } from "@/lib/utils";
import { predictXray, type PredictionResult } from "@/lib/predict.functions";

const ACCEPTED = ["image/jpeg", "image/jpg", "image/png"];
const MAX_BYTES = 10 * 1024 * 1024; // 10 MB

type HistoryItem = {
  id: string;
  name: string;
  thumb: string;
  prediction: PredictionResult["prediction"];
  confidence: number;
  date: string;
};

function formatBytes(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

/** Counts up to `value` for a satisfying result reveal. */
function AnimatedCounter({ value }: { value: number }) {
  const [display, setDisplay] = useState(0);
  useEffect(() => {
    let raf = 0;
    const start = performance.now();
    const dur = 900;
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / dur);
      const eased = 1 - Math.pow(1 - t, 3);
      setDisplay(value * eased);
      if (t < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [value]);
  return <>{display.toFixed(1)}</>;
}

export function UploadSection() {
  const predict = useServerFn(predictXray);
  const inputRef = useRef<HTMLInputElement>(null);

  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [dragging, setDragging] = useState(false);
  const [loading, setLoading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [result, setResult] = useState<PredictionResult | null>(null);
  const [history, setHistory] = useState<HistoryItem[]>([]);

  useEffect(() => {
    try {
      const raw = localStorage.getItem("pulmoscan-history");
      if (raw) setHistory(JSON.parse(raw));
    } catch {
      /* ignore */
    }
  }, []);

  const saveHistory = useCallback((items: HistoryItem[]) => {
    setHistory(items);
    try {
      localStorage.setItem("pulmoscan-history", JSON.stringify(items.slice(0, 12)));
    } catch {
      /* ignore */
    }
  }, []);

  const readFile = useCallback((f: File) => {
    if (!ACCEPTED.includes(f.type)) {
      toast.error("Unsupported file type", { description: "Please upload a JPG, JPEG or PNG image." });
      return;
    }
    if (f.size > MAX_BYTES) {
      toast.error("File too large", { description: "Maximum image size is 10 MB." });
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      setFile(f);
      setPreview(reader.result as string);
      setResult(null);
    };
    reader.onerror = () => toast.error("Could not read that file.");
    reader.readAsDataURL(f);
  }, []);

  const onDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setDragging(false);
      const f = e.dataTransfer.files?.[0];
      if (f) readFile(f);
    },
    [readFile],
  );

  const removeImage = () => {
    setFile(null);
    setPreview(null);
    setResult(null);
    if (inputRef.current) inputRef.current.value = "";
  };

  const runPrediction = async () => {
    if (!preview) return;
    setLoading(true);
    setResult(null);
    setProgress(8);
    const timer = setInterval(() => setProgress((p) => (p < 90 ? p + Math.random() * 12 : p)), 350);
    try {
      const res = await predict({ data: { image: preview } });
      clearInterval(timer);
      setProgress(100);
      setResult(res);

      if (res.prediction === "Invalid") {
        toast.warning("Not a chest X-ray", { description: "Please upload a valid chest X-ray image." });
      } else {
        toast.success(`Analysis complete: ${res.prediction}`);
        const item: HistoryItem = {
          id: crypto.randomUUID(),
          name: file?.name ?? "x-ray.jpg",
          thumb: preview,
          prediction: res.prediction,
          confidence: res.confidence,
          date: new Date().toLocaleString(),
        };
        saveHistory([item, ...history].slice(0, 12));
      }
    } catch (err) {
      clearInterval(timer);
      console.error(err);
      const msg = err instanceof Error ? err.message : "Something went wrong.";
      const friendly = /429/.test(msg)
        ? "Rate limit reached — please wait a moment and try again."
        : /402/.test(msg)
          ? "AI credits exhausted. Please add credits to continue."
          : "The analysis failed. Please try again.";
      toast.error("Prediction failed", { description: friendly });
    } finally {
      setLoading(false);
      setTimeout(() => setProgress(0), 600);
    }
  };

  const exportPdf = () => {
    if (!result || !preview) return;
    const doc = new jsPDF();
    const isNormal = result.prediction === "Normal";
    doc.setFillColor(21, 101, 192);
    doc.rect(0, 0, 210, 28, "F");
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(18);
    doc.text("PulmoScan AI — Lung Screening Report", 14, 18);

    doc.setTextColor(40, 40, 40);
    doc.setFontSize(11);
    doc.text(`Date: ${new Date().toLocaleString()}`, 14, 40);
    doc.text(`Image: ${file?.name ?? "x-ray"}`, 14, 48);

    try {
      doc.addImage(preview, "JPEG", 14, 56, 80, 80);
    } catch {
      /* ignore image errors */
    }

    doc.setFontSize(14);
    if (isNormal) doc.setTextColor(22, 130, 70);
    else doc.setTextColor(190, 40, 40);
    doc.text(`Prediction: ${result.prediction}`, 104, 66);
    doc.setTextColor(40, 40, 40);
    doc.setFontSize(12);
    doc.text(`Confidence: ${result.confidence.toFixed(1)}%`, 104, 76);

    doc.setFontSize(10);
    const expl = doc.splitTextToSize(result.explanation, 92);
    doc.text(expl, 104, 88);

    if (result.findings.length) {
      doc.text("Findings:", 104, 88 + expl.length * 5 + 6);
      result.findings.forEach((f, i) => {
        const lines = doc.splitTextToSize(`• ${f}`, 92);
        doc.text(lines, 104, 88 + expl.length * 5 + 12 + i * 6);
      });
    }

    doc.setTextColor(120, 120, 120);
    doc.setFontSize(8);
    doc.text(
      "Disclaimer: This is an AI screening aid and not a medical diagnosis. Always consult a qualified healthcare professional.",
      14,
      150,
      { maxWidth: 182 },
    );

    doc.save(`pulmoscan-report-${Date.now()}.pdf`);
  };

  const isNormal = result?.prediction === "Normal";
  const isInvalid = result?.prediction === "Invalid";

  return (
    <section id="upload" className="relative scroll-mt-20 py-24">
      <div className="mx-auto max-w-6xl px-5">
        <div className="mx-auto max-w-2xl text-center">
          <span className="text-sm font-semibold uppercase tracking-widest text-primary">Upload</span>
          <h2 className="mt-3 font-display text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
            Analyse A Chest X-Ray
          </h2>
          <p className="mt-4 text-muted-foreground">
            Upload a JPG or PNG chest X-ray image to receive an instant AI assessment.
          </p>
        </div>

        <div className="mt-12 grid gap-8 lg:grid-cols-2">
          {/* Upload card */}
          <Card className="border-border/60 bg-card p-6 shadow-card">
            {!preview ? (
              <div
                role="button"
                tabIndex={0}
                onClick={() => inputRef.current?.click()}
                onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && inputRef.current?.click()}
                onDragOver={(e) => {
                  e.preventDefault();
                  setDragging(true);
                }}
                onDragLeave={() => setDragging(false)}
                onDrop={onDrop}
                className={cn(
                  "flex min-h-[320px] cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed p-8 text-center transition-all",
                  dragging
                    ? "border-primary bg-primary/5 scale-[1.01]"
                    : "border-border hover:border-primary/60 hover:bg-primary/5",
                )}
              >
                <span className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-primary shadow-glow">
                  <UploadCloud className="h-8 w-8 text-primary-foreground" />
                </span>
                <p className="mt-5 font-display text-lg font-semibold text-foreground">
                  Drag & drop your X-ray here
                </p>
                <p className="mt-1 text-sm text-muted-foreground">or click to browse your files</p>
                <p className="mt-4 text-xs text-muted-foreground">JPG · JPEG · PNG · up to 10 MB</p>
              </div>
            ) : (
              <div>
                <div className="relative overflow-hidden rounded-2xl bg-slate-900">
                  <img src={preview} alt="X-ray preview" className="max-h-[340px] w-full object-contain" />
                  {loading && (
                    <div className="absolute inset-x-0 h-0.5 bg-primary-glow shadow-glow animate-scan" />
                  )}
                  <button
                    onClick={removeImage}
                    aria-label="Remove image"
                    className="absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-full bg-black/60 text-white transition-colors hover:bg-destructive"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                <div className="mt-4 flex items-center gap-3 rounded-xl bg-secondary/60 p-3">
                  <FileImage className="h-5 w-5 shrink-0 text-primary" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-foreground">{file?.name}</p>
                    <p className="text-xs text-muted-foreground">{file ? formatBytes(file.size) : ""}</p>
                  </div>
                  <Button variant="ghost" size="sm" onClick={removeImage} className="text-muted-foreground hover:text-destructive">
                    Remove
                  </Button>
                </div>

                {loading && (
                  <div className="mt-4">
                    <Progress value={progress} className="h-2" />
                    <p className="mt-2 text-center text-xs text-muted-foreground">Analysing image…</p>
                  </div>
                )}

                <Button
                  onClick={runPrediction}
                  disabled={loading}
                  className="mt-4 w-full bg-gradient-primary text-primary-foreground shadow-glow hover:opacity-90"
                  size="lg"
                >
                  {loading ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Predicting…
                    </>
                  ) : (
                    "Predict"
                  )}
                </Button>
              </div>
            )}
            <input
              ref={inputRef}
              type="file"
              accept=".jpg,.jpeg,.png,image/jpeg,image/png"
              className="hidden"
              onChange={(e) => e.target.files?.[0] && readFile(e.target.files[0])}
            />
          </Card>

          {/* Result card */}
          <Card className="flex flex-col border-border/60 bg-card p-6 shadow-card">
            {!result && !loading && (
              <div className="flex flex-1 flex-col items-center justify-center py-12 text-center">
                <span className="flex h-16 w-16 items-center justify-center rounded-2xl bg-secondary text-muted-foreground">
                  <FileImage className="h-8 w-8" />
                </span>
                <p className="mt-5 font-display text-lg font-semibold text-foreground">Awaiting analysis</p>
                <p className="mt-1 max-w-xs text-sm text-muted-foreground">
                  Your prediction and confidence score will appear here once you run an analysis.
                </p>
              </div>
            )}

            {loading && (
              <div className="flex flex-1 flex-col items-center justify-center py-12 text-center">
                <Loader2 className="h-10 w-10 animate-spin text-primary" />
                <p className="mt-5 font-display text-lg font-semibold text-foreground">Running AI model…</p>
                <p className="mt-1 text-sm text-muted-foreground">Preprocessing & evaluating lung patterns.</p>
              </div>
            )}

            {result && !loading && (
              <div className="animate-fade-up">
                <div
                  className={cn(
                    "rounded-2xl border p-6 text-center",
                    isInvalid
                      ? "border-amber-500/40 bg-amber-500/10"
                      : isNormal
                        ? "border-success/40 bg-success/10"
                        : "border-destructive/40 bg-destructive/10",
                  )}
                >
                  <span
                    className={cn(
                      "mx-auto flex h-14 w-14 items-center justify-center rounded-full",
                      isInvalid ? "bg-amber-500" : isNormal ? "bg-success" : "bg-destructive",
                    )}
                  >
                    {isInvalid ? (
                      <AlertTriangle className="h-7 w-7 text-white" />
                    ) : isNormal ? (
                      <CheckCircle2 className="h-7 w-7 text-white" />
                    ) : (
                      <AlertTriangle className="h-7 w-7 text-white" />
                    )}
                  </span>
                  <p className="mt-3 text-xs font-semibold uppercase tracking-widest text-muted-foreground">
                    Prediction
                  </p>
                  <p
                    className={cn(
                      "font-display text-3xl font-extrabold",
                      isInvalid ? "text-amber-600" : isNormal ? "text-success" : "text-destructive",
                    )}
                  >
                    {isInvalid ? "Invalid Image" : result.prediction}
                  </p>

                  {!isInvalid && (
                    <div className="mt-4">
                      <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">
                        Confidence
                      </p>
                      <p className="font-display text-2xl font-bold text-foreground">
                        <AnimatedCounter value={result.confidence} />%
                      </p>
                      <Progress value={result.confidence} className="mt-3 h-2" />
                    </div>
                  )}
                </div>

                <p className="mt-4 text-sm leading-relaxed text-muted-foreground">{result.explanation}</p>

                {result.findings.length > 0 && !isInvalid && (
                  <ul className="mt-4 space-y-1.5">
                    {result.findings.map((f, i) => (
                      <li key={i} className="flex items-start gap-2 text-sm text-foreground">
                        <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />
                        {f}
                      </li>
                    ))}
                  </ul>
                )}

                {!isInvalid && (
                  <p className="mt-4 rounded-lg bg-secondary/60 p-3 text-xs leading-relaxed text-muted-foreground">
                    This result is an AI prediction and should be reviewed by a qualified healthcare
                    professional. It is not a medical diagnosis.
                  </p>
                )}

                {!isInvalid && (
                  <Button onClick={exportPdf} variant="outline" className="mt-4 w-full">
                    <Download className="mr-2 h-4 w-4" /> Export Result as PDF
                  </Button>
                )}
              </div>
            )}
          </Card>
        </div>

        {/* History */}
        {history.length > 0 && (
          <div className="mt-12">
            <div className="flex items-center justify-between">
              <h3 className="flex items-center gap-2 font-display text-lg font-bold text-foreground">
                <History className="h-5 w-5 text-primary" /> Prediction History
              </h3>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => saveHistory([])}
                className="text-muted-foreground hover:text-destructive"
              >
                <Trash2 className="mr-1.5 h-4 w-4" /> Clear
              </Button>
            </div>
            <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {history.map((h) => (
                <Card key={h.id} className="flex items-center gap-3 border-border/60 bg-card p-3 shadow-card">
                  <img src={h.thumb} alt={h.name} className="h-14 w-14 shrink-0 rounded-lg object-cover" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-foreground">{h.name}</p>
                    <p className="text-xs text-muted-foreground">{h.date}</p>
                    <p
                      className={cn(
                        "mt-0.5 text-xs font-semibold",
                        h.prediction === "Normal" ? "text-success" : "text-destructive",
                      )}
                    >
                      {h.prediction} · {h.confidence.toFixed(1)}%
                    </p>
                  </div>
                </Card>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
