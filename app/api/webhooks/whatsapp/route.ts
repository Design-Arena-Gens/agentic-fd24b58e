import { NextRequest } from "next/server";
import {
  formatQuoteForWhatsapp,
  processAudioMessage,
  processImageMessage,
  processTextMessage
} from "@/lib/workflow";

function buildTwiml(message: string) {
  return `<?xml version="1.0" encoding="UTF-8"?>
<Response>
  <Message>${message}</Message>
</Response>`;
}

export async function POST(request: NextRequest) {
  const formData = await request.formData();
  const body = formData.get("Body")?.toString() ?? "";
  const numMedia = Number(formData.get("NumMedia") ?? "0");

  try {
    if (numMedia > 0) {
      const mediaType = formData.get("MediaContentType0")?.toString() ?? "";
      const mediaUrl = formData.get("MediaUrl0")?.toString() ?? "";

      if (!mediaUrl) {
        return new Response(buildTwiml("Unable to read the attachment."), {
          headers: { "Content-Type": "application/xml" }
        });
      }

      if (mediaType.startsWith("audio/")) {
        const result = await processAudioMessage({
          url: mediaUrl,
          contentType: mediaType
        });
        const message = formatQuoteForWhatsapp(result);
        return new Response(buildTwiml(message), {
          headers: { "Content-Type": "application/xml" }
        });
      }

      if (mediaType.startsWith("image/")) {
        const result = await processImageMessage({
          url: mediaUrl,
          contentType: mediaType
        });
        const message = formatQuoteForWhatsapp(result);
        return new Response(buildTwiml(message), {
          headers: { "Content-Type": "application/xml" }
        });
      }

      return new Response(
        buildTwiml("Please send audio (voice note), text, or an image of the requirements."),
        {
          headers: { "Content-Type": "application/xml" }
        }
      );
    }

    if (!body) {
      return new Response(buildTwiml("Please send a list of materials to quote."), {
        headers: { "Content-Type": "application/xml" }
      });
    }

    const result = await processTextMessage(body);
    const message = formatQuoteForWhatsapp(result);

    return new Response(buildTwiml(message), {
      headers: { "Content-Type": "application/xml" }
    });
  } catch (error) {
    console.error(error);
    return new Response(buildTwiml("We could not process your request. Please try again."), {
      headers: { "Content-Type": "application/xml" },
      status: 500
    });
  }
}
