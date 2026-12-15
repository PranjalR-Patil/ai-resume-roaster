import { useRef, useState } from "react";

// Click-or-drag area for a PDF. It only hands the chosen file to the parent via onFile.
export default function UploadDropzone({ onFile, busy, fileName }) {
  const inputRef = useRef(null);
  const [dragging, setDragging] = useState(false);

  function choose(file) {
    if (file) onFile(file);
  }

  return (
    <div
      onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
      onDragLeave={() => setDragging(false)}
      onDrop={(e) => { e.preventDefault(); setDragging(false); if (!busy) choose(e.dataTransfer.files?.[0]); }}
      className={`rounded-2xl border-2 border-dashed p-6 text-center transition ${
        dragging ? "border-accent bg-accent/10" : "border-line bg-panel-2"
      }`}
    >
      <input
        ref={inputRef}
        type="file"
        accept="application/pdf,.pdf"
        data-testid="pdf-input"
        className="hidden"
        onChange={(e) => { choose(e.target.files?.[0]); e.target.value = ""; }}
      />
      <p className="text-sm font-semibold text-white">
        {busy ? "Reading your PDF..." : fileName ? `Loaded: ${fileName}` : "Drag a PDF resume here"}
      </p>
      <p className="mt-1 text-xs text-muted">PDF only, up to 4 MB</p>
      <button
        type="button"
        disabled={busy}
        onClick={() => inputRef.current?.click()}
        className="mt-4 rounded-full border border-accent/60 px-5 py-2 text-sm font-bold text-accent-soft transition hover:bg-accent/10 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {fileName ? "Choose a different PDF" : "Choose PDF"}
      </button>
    </div>
  );
}
