import { useRef, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { FileUp, Loader2, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { parseCvText } from "@/lib/cv-import.functions";
import type { CvBackground } from "@/lib/cv-import";

async function fileToText(file: File) {
  const name = file.name.toLowerCase();
  const buf = await file.arrayBuffer();
  if (name.endsWith(".pdf")) {
    const { extractText, getDocumentProxy } = await import("unpdf");
    const pdf = await getDocumentProxy(new Uint8Array(buf));
    const { text } = await extractText(pdf, { mergePages: true });
    return text;
  }
  if (name.endsWith(".docx")) {
    const mammoth = await import("mammoth");
    const { value } = await mammoth.extractRawText({ arrayBuffer: buf });
    return value;
  }
  throw new Error("Upload a PDF or Word (.docx) file.");
}

export function CvImport({ onImport }: { onImport: (cv: CvBackground) => void }) {
  const [paste, setPaste] = useState("");
  const [busy, setBusy] = useState<string | null>(null);
  const input = useRef<HTMLInputElement>(null);
  const parse = useServerFn(parseCvText);

  async function run(getText: () => Promise<string>, label: string) {
    setBusy(label);
    try {
      const text = (await getText()).trim();
      if (text.length < 40) throw new Error("Couldn't find readable text. Try pasting it instead.");
      const cv = await parse({ data: { text: text.slice(0, 60000) } });
      onImport(cv);
      setPaste("");
      toast.success("CV read — review the filled sections, then press Save.");
    } catch (e) { toast.error(e instanceof Error ? e.message : "Couldn't read your CV."); }
    finally { setBusy(null); if (input.current) input.current.value = ""; }
  }

  return (
    <section className="space-y-3 rounded-lg border border-primary/30 bg-primary/5 p-4">
      <div>
        <h2 className="flex items-center gap-2 font-medium"><Sparkles className="size-4 text-primary" />Fill from your CV</h2>
        <p className="text-xs text-muted-foreground">Fills skills, experience, education and certifications. Job targeting stays as you set it.</p>
      </div>
      <div className="flex flex-wrap gap-2">
        <input ref={input} type="file" accept=".pdf,.docx" className="hidden" aria-label="CV file" disabled={!!busy}
          onChange={e => { const f = e.target.files?.[0]; if (f) void run(() => fileToText(f), "file"); }} />
        <Button type="button" variant="outline" size="sm" disabled={!!busy} onClick={() => input.current?.click()}>
          {busy === "file" ? <Loader2 className="animate-spin" /> : <FileUp />}Upload PDF or Word
        </Button>
      </div>
      <Textarea value={paste} onChange={e => setPaste(e.target.value)} placeholder="…or paste your CV text here" rows={4} disabled={!!busy} aria-label="Paste CV text" />
      <Button type="button" size="sm" disabled={!!busy || paste.trim().length < 40} onClick={() => void run(async () => paste, "paste")}>
        {busy === "paste" ? <Loader2 className="animate-spin" /> : <Sparkles />}Read pasted text
      </Button>
      {busy ? <p role="status" className="font-mono text-xs text-muted-foreground">Reading your CV… this can take up to a minute.</p> : null}
    </section>
  );
}
