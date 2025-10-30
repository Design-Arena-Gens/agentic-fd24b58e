import { NextRequest } from "next/server";
import {
  buildQuoteFromText,
  formatQuoteForWhatsapp,
  processTextMessage
} from "@/lib/workflow";
import {
  transcribeAudioFromBuffer,
  visionTextExtractionFromImage
} from "@/lib/openai";

export async function POST(request: NextRequest) {
  const payload = await request.json();
  const type = payload.type as string;

  try {
    if (type === "text") {
      const result = await processTextMessage(payload.content);
      return Response.json({
        result,
        formatted: formatQuoteForWhatsapp(result)
      });
    }

    if (type === "audio") {
      const base64 = payload.base64 as string;
      const format = payload.format as string;
      const buffer = Buffer.from(base64, "base64");
      const transcript = await transcribeAudioFromBuffer(buffer, format);
      const result = await buildQuoteFromText(transcript, transcript);
      return Response.json({
        result,
        formatted: formatQuoteForWhatsapp(result)
      });
    }

    if (type === "image") {
      const base64 = payload.base64 as string;
      const contentType = payload.contentType as string;
      const text = await visionTextExtractionFromImage(contentType, base64);
      const result = await buildQuoteFromText(text);
      return Response.json({
        result,
        formatted: formatQuoteForWhatsapp(result)
      });
    }

    return Response.json({ error: "Unsupported payload type" }, { status: 400 });
  } catch (error) {
    console.error(error);
    return Response.json({ error: "Failed to process quote" }, { status: 500 });
  }
}
