import { createServerFn } from "@tanstack/react-start";
import { generateText, Output } from "ai";
import { z } from "zod";
import { createLovableAiGatewayProvider } from "./ai-gateway.server";

// Input: a base64 data URL of the uploaded chest X-ray image.
const PredictInput = z.object({
  image: z
    .string()
    .min(1)
    .refine((v) => v.startsWith("data:image/"), "Must be an image data URL"),
});

export type PredictionResult = {
  prediction: "Normal" | "Abnormal" | "Invalid";
  confidence: number;
  explanation: string;
  findings: string[];
};

const ResultSchema = z.object({
  prediction: z
    .enum(["Normal", "Abnormal", "Invalid"])
    .describe(
      "Normal if lungs appear healthy, Abnormal if abnormal lung patterns are detected, Invalid if the image is NOT a chest X-ray.",
    ),
  confidence: z
    .number()
    .describe("Confidence percentage from 0 to 100 for the prediction."),
  explanation: z
    .string()
    .describe("A 1-2 sentence professional explanation of the assessment."),
  findings: z
    .array(z.string())
    .describe("Up to 4 short observed findings or notable features."),
});

export const predictXray = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => PredictInput.parse(input))
  .handler(async ({ data }): Promise<PredictionResult> => {
    const key = process.env.LOVABLE_API_KEY;
    if (!key) throw new Error("AI is not configured (missing LOVABLE_API_KEY).");

    const gateway = createLovableAiGatewayProvider(key);

    const { output } = await generateText({
      model: gateway("google/gemini-3-flash-preview"),
      output: Output.object({ schema: ResultSchema }),
      messages: [
        {
          role: "system",
          content:
            "You are an AI radiology assistant that analyzes chest X-ray images. " +
            "Classify the lungs as Normal or Abnormal and give a confidence percentage. " +
            "If the uploaded image is clearly NOT a chest X-ray, set prediction to 'Invalid'. " +
            "Be objective and concise. This is a screening aid, not a diagnosis.",
        },
        {
          role: "user",
          content: [
            {
              type: "text",
              text: "Analyze this chest X-ray and classify the lungs as Normal or Abnormal with a confidence score and brief findings.",
            },
            { type: "image", image: data.image },
          ],
        },
      ],
    });

    // Model may return 0-1 or 0-100; normalize to a percentage.
    let raw = output.confidence;
    if (raw > 0 && raw <= 1) raw = raw * 100;
    const confidence = Math.max(0, Math.min(100, Math.round(raw * 10) / 10));
    return {
      prediction: output.prediction,
      confidence,
      explanation: output.explanation,
      findings: output.findings.slice(0, 4),
    };
  });
