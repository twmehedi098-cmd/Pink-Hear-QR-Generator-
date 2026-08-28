import { useState } from "react";
import type {
  CornerDotType,
  CornerSquareType,
  DotType,
  FrameStyle,
  QrDesign,
  ShapeMask,
} from "../lib/design";

interface Props {
  design: QrDesign;
  setDesign: (d: QrDesign) => void;
}

const DOT_TYPES: { id: DotType; label: string }[] = [
  { id: "square", label: "Square" },
  { id: "dots", label: "Dots" },
  { id: "rounded", label: "Rounded" },
  { id: "extra-rounded", label: "Extra rounded" },
  { id: "classy", label: "Classy" },
  { id: "classy-rounded", label: "Classy rounded" },
];

const CORNER_SQUARE_TYPES: { id: CornerSquareType; label: string }[] = [
  { id: "square", label: "Square" },
  { id: "dot", label: "Dot" },
  { id: "extra-rounded", label: "Extra rounded" },
];

const CORNER_DOT_TYPES: { id: CornerDotType; label: string }[] = [
  { id: "square", label: "Square" },
  { id: "dot", label: "Dot" },
];

const FRAME_STYLES: { id: FrameStyle; label: string }[] = [
  { id: "none", label: "None" },
  { id: "rounded", label: "Rounded" },
  { id: "badge", label: "Badge" },
  { id: "circle", label: "Circle" },
];

const SECTIONS = ["Colors", "Dots & corners", "Logo", "Frame & shape", "Advanced"] as const;

export default function Customizer({ design, setDesign }: Props) {
  const [open, setOpen] = useState<(typeof SECTIONS)[number]>("Colors");
  const patch = (p: Partial<QrDesign>) => setDesign({ ...design, ...p });

  const onLogoFile = (file: File | null) => {
    if (!file) {
      patch({ logo: null });
      return;
    }
    const reader = new FileReader();
    reader.onload = () => patch({ logo: reader.result as string, errorCorrection: "H" });
    reader.readAsDataURL(file);
  };

  return (
    <div className="mt-6 pt-5 border-t border-black/10">
      <div className="flex flex-wrap gap-1.5 mb-4">
        {SECTIONS.map((s) => (
          <button
            key={s}
            onClick={() => setOpen(s)}
            className={`font-mono text-[10px] uppercase tracking-wider px-2.5 py-1.5 border-[1.5px] ${
              open === s ? "bg-ink text-paper border-ink" : "border-ink/30 text-[#55524A]"
            }`}
          >
            {s}
          </button>
        ))}
      </div>

      {open === "Colors" && (
        <div className="grid gap-3.5">
          <div className="grid grid-cols-2 gap-3.5">
            <div>
              <label className="mhn-label">Foreground</label>
              <div className="flex items-center gap-2">
                <input type="color" className="mhn-swatch" value={design.fgColor} onChange={(e) => patch({ fgColor: e.target.value })} />
                <input className="mhn-input" value={design.fgColor} onChange={(e) => patch({ fgColor: e.target.value })} />
              </div>
            </div>
            <div>
              <label className="mhn-label">Background</label>
              <div className="flex items-center gap-2">
                <input
                  type="color"
                  className="mhn-swatch"
                  value={design.bgColor}
                  onChange={(e) => patch({ bgColor: e.target.value })}
                  disabled={design.transparentBg}
                />
                <input
                  className="mhn-input"
                  value={design.bgColor}
                  onChange={(e) => patch({ bgColor: e.target.value })}
                  disabled={design.transparentBg}
                />
              </div>
            </div>
          </div>
          <label className="flex items-center gap-2 font-mono text-xs">
            <input type="checkbox" checked={design.transparentBg} onChange={(e) => patch({ transparentBg: e.target.checked })} />
            transparent background
          </label>

          <label className="flex items-center gap-2 font-mono text-xs mt-1">
            <input type="checkbox" checked={design.useGradient} onChange={(e) => patch({ useGradient: e.target.checked })} />
            use gradient (foreground → second color)
          </label>
          {design.useGradient && (
            <div className="grid grid-cols-2 gap-3.5">
              <div>
                <label className="mhn-label">Second color</label>
                <input type="color" className="mhn-swatch" value={design.gradientColor} onChange={(e) => patch({ gradientColor: e.target.value })} />
              </div>
              <div>
                <label className="mhn-label">Gradient type</label>
                <select className="mhn-input" value={design.gradientType} onChange={(e) => patch({ gradientType: e.target.value as any })}>
                  <option value="linear">Linear</option>
                  <option value="radial">Radial</option>
                </select>
              </div>
              {design.gradientType === "linear" && (
                <div className="col-span-2">
                  <label className="mhn-label">Rotation ({design.gradientRotation}°)</label>
                  <input
                    type="range"
                    min={0}
                    max={360}
                    value={design.gradientRotation}
                    onChange={(e) => patch({ gradientRotation: Number(e.target.value) })}
                    className="w-full"
                  />
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {open === "Dots & corners" && (
        <div className="grid gap-3.5">
          <div>
            <label className="mhn-label">Dot style</label>
            <select className="mhn-input" value={design.dotType} onChange={(e) => patch({ dotType: e.target.value as DotType })}>
              {DOT_TYPES.map((d) => (
                <option key={d.id} value={d.id}>{d.label}</option>
              ))}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-3.5">
            <div>
              <label className="mhn-label">Corner square style</label>
              <select className="mhn-input" value={design.cornerSquareType} onChange={(e) => patch({ cornerSquareType: e.target.value as CornerSquareType })}>
                {CORNER_SQUARE_TYPES.map((d) => (
                  <option key={d.id} value={d.id}>{d.label}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="mhn-label">Corner square color</label>
              <input type="color" className="mhn-swatch" value={design.cornerSquareColor} onChange={(e) => patch({ cornerSquareColor: e.target.value })} />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3.5">
            <div>
              <label className="mhn-label">Corner dot style</label>
              <select className="mhn-input" value={design.cornerDotType} onChange={(e) => patch({ cornerDotType: e.target.value as CornerDotType })}>
                {CORNER_DOT_TYPES.map((d) => (
                  <option key={d.id} value={d.id}>{d.label}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="mhn-label">Corner dot color</label>
              <input type="color" className="mhn-swatch" value={design.cornerDotColor} onChange={(e) => patch({ cornerDotColor: e.target.value })} />
            </div>
          </div>
        </div>
      )}

      {open === "Logo" && (
        <div className="grid gap-3.5">
          <div>
            <label className="mhn-label">Center logo</label>
            <div className="flex items-center gap-2.5">
              <input
                type="file"
                accept="image/*"
                onChange={(e) => onLogoFile(e.target.files?.[0] ?? null)}
                className="mhn-input"
                style={{ padding: "8px" }}
              />
              {design.logo && (
                <button className="mhn-btn ghost" style={{ padding: "10px 12px" }} onClick={() => patch({ logo: null })}>
                  Clear
                </button>
              )}
            </div>
            {design.logo && (
              <p className="font-mono text-[10px] text-[#8a867a] mt-1.5">
                Error correction auto-raised to H so the code still scans with a logo.
              </p>
            )}
          </div>
          {design.logo && (
            <>
              <div>
                <label className="mhn-label">Logo size ({Math.round(design.logoSize * 100)}%)</label>
                <input type="range" min={0.1} max={0.5} step={0.02} value={design.logoSize} onChange={(e) => patch({ logoSize: Number(e.target.value) })} className="w-full" />
              </div>
              <label className="flex items-center gap-2 font-mono text-xs">
                <input type="checkbox" checked={design.hideBackgroundDots} onChange={(e) => patch({ hideBackgroundDots: e.target.checked })} />
                hide dots behind logo
              </label>
            </>
          )}
        </div>
      )}

      {open === "Frame & shape" && (
        <div className="grid gap-3.5">
          <div className="grid grid-cols-2 gap-3.5">
            <div>
              <label className="mhn-label">Frame style</label>
              <select className="mhn-input" value={design.frame} onChange={(e) => patch({ frame: e.target.value as FrameStyle })}>
                {FRAME_STYLES.map((f) => (
                  <option key={f.id} value={f.id}>{f.label}</option>
                ))}
              </select>
            </div>
            {design.frame !== "none" && (
              <div>
                <label className="mhn-label">Frame color</label>
                <input type="color" className="mhn-swatch" value={design.frameColor} onChange={(e) => patch({ frameColor: e.target.value })} />
              </div>
            )}
          </div>
          {design.frame !== "none" && design.frame !== "circle" && (
            <div>
              <label className="mhn-label">Frame caption</label>
              <input className="mhn-input" value={design.frameCaption} onChange={(e) => patch({ frameCaption: e.target.value })} placeholder="SCAN ME" />
            </div>
          )}
          <div>
            <label className="mhn-label">Shape mask</label>
            <select className="mhn-input" value={design.shapeMask} onChange={(e) => patch({ shapeMask: e.target.value as ShapeMask })}>
              <option value="none">None</option>
              <option value="heart">Heart</option>
            </select>
          </div>
        </div>
      )}

      {open === "Advanced" && (
        <div className="grid gap-3.5">
          <div className="grid grid-cols-2 gap-3.5">
            <div>
              <label className="mhn-label">Error correction</label>
              <select className="mhn-input" value={design.errorCorrection} onChange={(e) => patch({ errorCorrection: e.target.value as any })}>
                <option value="L">L · 7%</option>
                <option value="M">M · 15%</option>
                <option value="Q">Q · 25%</option>
                <option value="H">H · 30%</option>
              </select>
            </div>
            <div>
              <label className="mhn-label">Margin ({design.margin}px)</label>
              <input type="range" min={0} max={40} value={design.margin} onChange={(e) => patch({ margin: Number(e.target.value) })} className="w-full" />
            </div>
          </div>
          <div>
            <label className="mhn-label">Export size ({design.size}px)</label>
            <input type="range" min={200} max={1200} step={20} value={design.size} onChange={(e) => patch({ size: Number(e.target.value) })} className="w-full" />
          </div>
        </div>
      )}
    </div>
  );
}
