/* eslint-disable react/no-unescaped-entities */
"use client";

import { useMemo, useState } from "react";

type QuoteResponse = {
  formatted: string;
  result: {
    lines: Array<{
      itemName: string;
      quantity: number;
      unit: string;
      unitPrice: number;
      total: number;
      sourceMatch: string;
      notes?: string;
    }>;
    missing: Array<{
      itemName: string;
      quantity: number;
      notes?: string;
    }>;
    subtotal: number;
    comments?: string;
    transcript?: string;
    rawText: string;
  };
};

const steps = [
  {
    title: "1. WhatsApp → Twilio Webhook",
    detail:
      "New WhatsApp messages (text, audio, or images) arrive via the Twilio WhatsApp Business API and hit the `POST /api/webhooks/whatsapp` edge function."
  },
  {
    title: "2. AI Understanding",
    detail:
      "Voice notes are transcribed with Whisper, images are read with GPT-4o vision, and plain text is used directly. GPT-4.1-mini extracts structured line items."
  },
  {
    title: "3. Google Sheets Pricing",
    detail:
      "Each item is matched to the price list stored in Google Sheets (`PriceList` tab with ItemName, Keywords, Price, Unit). Keywords provide fuzzy matching."
  },
  {
    title: "4. Quote Formatting",
    detail:
      "Matched items are multiplied by requested quantities, totals are calculated, missing items are highlighted, and a WhatsApp-friendly message is generated."
  },
  {
    title: "5. Auto-Reply",
    detail:
      "The webhook returns TwiML with the formatted quote, which Twilio sends back to WhatsApp instantly."
  }
];

function ExampleCard({
  title,
  children
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="rounded-2xl border border-white/10 bg-white/5 p-6 backdrop-blur">
      <h3 className="text-lg font-semibold text-sky-300">{title}</h3>
      <div className="mt-3 text-sm text-slate-200">{children}</div>
    </div>
  );
}

export default function HomePage() {
  const [input, setInput] = useState(
    "Need 120 bags of Ambuja cement and 45 TMT bars 12mm. Also add 30kg binding wire."
  );
  const [loading, setLoading] = useState(false);
  const [output, setOutput] = useState<QuoteResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  const formattedPreview = useMemo(() => output?.formatted ?? "", [output]);

  async function handleDemo() {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch("/api/quote", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type: "text", content: input })
      });
      if (!response.ok) {
        throw new Error("Request failed");
      }
      const data = (await response.json()) as QuoteResponse;
      setOutput(data);
    } catch (err) {
      console.error(err);
      setError("Unable to generate quote. Check your API keys & sheet config.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="mx-auto flex max-w-5xl flex-col gap-16 px-6 py-16">
      <header className="space-y-6">
        <span className="inline-flex items-center gap-2 rounded-full border border-sky-400/50 bg-sky-500/10 px-4 py-1 text-xs font-semibold uppercase tracking-widest text-sky-200">
          WhatsApp Quotation Automation
        </span>
        <h1 className="text-4xl font-semibold tracking-tight text-white sm:text-5xl">
          Respond to procurement requests in seconds with an AI-powered quoting
          assistant.
        </h1>
        <p className="max-w-2xl text-base text-slate-200/90">
          Drop this project on Vercel, wire it to Twilio WhatsApp, OpenAI, and
          your Google Sheets price list, and you have a production-grade quoting
          engine that handles voice notes, photos, and text automatically.
        </p>
      </header>

      <section className="grid gap-6 sm:grid-cols-2">
        {steps.map((step) => (
          <ExampleCard key={step.title} title={step.title}>
            {step.detail}
          </ExampleCard>
        ))}
      </section>

      <section className="grid gap-6 rounded-3xl border border-white/10 bg-white/5 p-8 backdrop-blur lg:grid-cols-2">
        <div className="space-y-4">
          <h2 className="text-2xl font-semibold text-white">Live prompt demo</h2>
          <p className="text-sm text-slate-200/80">
            Paste a WhatsApp message to see the quote formatter output. The API
            route mirrors the webhook pipeline.
          </p>
          <textarea
            value={input}
            onChange={(event) => setInput(event.target.value)}
            rows={7}
            className="w-full rounded-xl border border-white/10 bg-black/40 p-4 text-sm text-white outline-none transition focus:border-sky-400 focus:ring-2 focus:ring-sky-400/40"
            placeholder="Paste a customer message here..."
          />
          <button
            type="button"
            onClick={handleDemo}
            disabled={loading}
            className="inline-flex w-full items-center justify-center rounded-xl bg-sky-500/80 px-4 py-3 text-sm font-semibold text-white transition hover:bg-sky-400 focus:outline-none focus:ring-2 focus:ring-sky-300 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? "Generating…" : "Generate Quote"}
          </button>
          {error && <p className="text-sm text-rose-300">{error}</p>}
        </div>

        <div className="flex flex-col gap-4 rounded-2xl border border-white/10 bg-black/40 p-6 text-sm text-slate-100">
          <div className="flex items-center justify-between border-b border-white/10 pb-3">
            <span className="font-semibold uppercase tracking-wide text-slate-300">
              WhatsApp reply preview
            </span>
            <span className="rounded-full bg-emerald-500/20 px-3 py-1 text-xs font-semibold text-emerald-300">
              AI generated
            </span>
          </div>
          <pre className="whitespace-pre-wrap break-words font-mono text-xs text-slate-100">
            {formattedPreview || "Quote will appear here."}
          </pre>
        </div>
      </section>

      <section className="grid gap-6 md:grid-cols-2">
        <ExampleCard title="Google Sheet schema">
          <pre className="rounded-xl bg-black/40 p-4 font-mono text-xs text-sky-100">
            {`Sheet: PriceList
┌─────────────┬───────────────────────────────┬──────────┬─────────────┐
│ ItemName    │ Keywords                      │ Price    │ Unit        │
├─────────────┼───────────────────────────────┼──────────┼─────────────┤
│ Ambuja OPC  │ cement, ambuja, opc, cement bag│ 380      │ bag         │
│ 12mm TMT    │ tmt, bar, rod, 12mm sariya     │ 650      │ piece       │
└─────────────┴───────────────────────────────┴──────────┴─────────────┘`}
          </pre>
        </ExampleCard>
        <ExampleCard title="Environment variables">
          <ul className="space-y-2 text-xs text-slate-100">
            <li>
              <span className="font-medium text-sky-200">OPENAI_API_KEY</span> – for Whisper,
              GPT-4o vision, and GPT-4.1 parsing.
            </li>
            <li>
              <span className="font-medium text-sky-200">GOOGLE_SERVICE_ACCOUNT_EMAIL</span> /
              PRIVATE_KEY – read-only access to your price sheet.
            </li>
            <li>
              <span className="font-medium text-sky-200">GOOGLE_SHEETS_ID</span> – the spreadsheet
              ID of your price list.
            </li>
            <li>
              <span className="font-medium text-sky-200">TWILIO_ACCOUNT_SID / TWILIO_AUTH_TOKEN</span>{" "}
              – optional, required only to fetch protected media from Twilio.
            </li>
          </ul>
        </ExampleCard>
      </section>
    </main>
  );
}
