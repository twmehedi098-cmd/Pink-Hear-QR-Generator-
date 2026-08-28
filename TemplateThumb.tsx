import { useEffect, useRef, useState } from "react";
import type { Template } from "../lib/design";
import { defaultDesign } from "../lib/design";

export default function TemplateThumb({ template }: { template: Template }) {
  const ref = useRef<HTMLDivElement | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const mod = await import("qr-code-styling");
      if (cancelled || !ref.current) return;
      const QRCodeStyling = mod.default as any;
      const design = { ...defaultDesign, ...template.design };
      const gradient = design.useGradient
        ? {
            type: design.gradientType,
            rotation: (design.gradientRotation * Math.PI) / 180,
            colorStops: [
              { offset: 0, color: design.fgColor },
              { offset: 1, color: design.gradientColor },
            ],
          }
        : undefined;
      const instance = new QRCodeStyling({
        width: 120,
        height: 120,
        type: "canvas",
        data: "https://example.com",
        margin: 8,
        qrOptions: { errorCorrectionLevel: design.errorCorrection },
        dotsOptions: { color: design.fgColor, type: design.dotType, gradient },
        backgroundOptions: { color: design.transparentBg ? "transparent" : design.bgColor },
        cornersSquareOptions: { color: design.cornerSquareColor, type: design.cornerSquareType },
        cornersDotOptions: { color: design.cornerDotColor, type: design.cornerDotType },
      });
      ref.current.innerHTML = "";
      instance.append(ref.current);
      setReady(true);
    })();
    return () => {
      cancelled = true;
    };
  }, [template]);

  return (
    <div
      ref={ref}
      className="w-full aspect-square flex items-center justify-center"
      style={{ background: template.design.bgColor ?? defaultDesign.bgColor }}
    >
      {!ready && <span className="font-mono text-[9px] text-[#8a867a]">…</span>}
    </div>
  );
}
