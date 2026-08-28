import { useMemo, useState } from "react";
import { Check, Copy, Download } from "lucide-react";
import Header from "./components/Header";
import Footer from "./components/Footer";
import ContentForm from "./components/ContentForm";
import Customizer from "./components/Customizer";
import TemplatesView from "./components/TemplatesView";
import GuidesView from "./components/GuidesView";
import { QrFrame } from "./components/QrCanvas";
import { contentTypes, defaultDesign, templateById, buildPayload, type QrDesign, type ContentType } from "./lib/design";
import { useQrCode } from "./lib/use-qr-code";
import { maskClipPath } from "./lib/shape-mask";

type View = "generator" | "templates" | "guides";

export default function App() {
  const [view, setView] = useState<View>("generator");
  const [design, setDesign] = useState<QrDesign>(defaultDesign);
  const [copied, setCopied] = useState(false);

  const previewSize = 260;
  const { containerRef, download, ready } = useQrCode(design, previewSize);

  const payload = useMemo(() => buildPayload(design.type, design.values), [design.type, design.values]);
  const clip = useMemo(() => maskClipPath(design.shapeMask, previewSize), [design.shapeMask]);

  const applyTemplate = (id: string) => {
    const t = templateById(id);
    if (!t) return;
    setDesign((d) => ({ ...d, ...t.design }));
    setView("generator");
  };

  const copyData = () => {
    if (!payload) return;
    navigator.clipboard?.writeText(payload).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    });
  };

  return (
    <div className="min-h-screen w-full font-display text-ink px-4 py-8 box-border">
      <div className="max-w-[1040px] mx-auto">
        <Header view={view} setView={setView} />

        {view === "templates" && <TemplatesView onUse={applyTemplate} />}
        {view === "guides" && <GuidesView />}

        {view === "generator" && (
          <div className="grid grid-cols-1 md:grid-cols-[1.25fr_1fr] border-[1.5px] border-ink bg-[#FBF8F0] shadow-[6px_6px_0_rgba(22,22,21,0.9)]">
            {/* LEFT: content + customization */}
            <div className="p-6 md:border-r-2 md:border-dashed md:border-ink">
              <div className="flex border-b-[1.5px] border-ink mb-5 flex-wrap">
                {contentTypes.map((t) => (
                  <button
                    key={t.id}
                    onClick={() => setDesign({ ...design, type: t.id as ContentType })}
                    className={`mhn-tab flex-1 min-w-[60px] ${design.type === t.id ? "active" : ""}`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>

              <ContentForm
                type={design.type}
                values={design.values}
                onChange={(values) => setDesign({ ...design, values })}
              />

              <Customizer design={design} setDesign={setDesign} />
            </div>

            {/* RIGHT: preview + export */}
            <div className="p-6 flex flex-col items-center">
              <div className="font-mono text-[10px] tracking-widest text-[#55524A] mb-3.5 uppercase self-start">
                {!ready ? "loading engine…" : payload ? "live preview" : "fill in the form"}
              </div>

              <QrFrame design={design}>
                <div
                  ref={containerRef}
                  style={{
                    width: previewSize,
                    height: previewSize,
                    clipPath: clip,
                  }}
                />
              </QrFrame>

              <div className="font-mono text-[10px] text-[#8a867a] mt-3 text-center tracking-wide">
                {contentTypes.find((t) => t.id === design.type)?.label.toUpperCase()} · EC {design.errorCorrection}
              </div>

              <div className="w-full border-t-2 border-dashed border-ink" style={{ margin: "18px 0" }} />

              <div className="w-full grid grid-cols-3 gap-2.5">
                <button className="mhn-btn" onClick={() => download("png")} disabled={!payload}>
                  <Download size={14} /> PNG
                </button>
                <button className="mhn-btn" onClick={() => download("jpeg")} disabled={!payload}>
                  <Download size={14} /> JPG
                </button>
                <button className="mhn-btn" onClick={() => download("svg")} disabled={!payload}>
                  <Download size={14} /> SVG
                </button>
              </div>
              <button className="mhn-btn ghost w-full mt-2.5" onClick={copyData} disabled={!payload}>
                {copied ? <Check size={14} /> : <Copy size={14} />} {copied ? "Copied raw data" : "Copy raw data"}
              </button>
            </div>
          </div>
        )}

        <Footer />
      </div>
    </div>
  );
}
