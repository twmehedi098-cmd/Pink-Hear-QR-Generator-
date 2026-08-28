import { useCallback, useEffect, useRef, useState } from "react";
import { buildPayload, type QrDesign } from "./design";

type AnyQr = {
  append: (el: HTMLElement) => void;
  update: (o: Record<string, unknown>) => void;
  getRawData: (ext: string) => Promise<Blob | null>;
};

function buildOptions(design: QrDesign, size: number) {
  const data = buildPayload(design.type, design.values) || " ";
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

  return {
    width: size,
    height: size,
    type: "canvas",
    data,
    margin: design.margin,
    image: design.logo ?? undefined,
    qrOptions: { errorCorrectionLevel: design.errorCorrection },
    imageOptions: {
      crossOrigin: "anonymous",
      margin: design.logoMargin,
      imageSize: design.logoSize,
      hideBackgroundDots: design.hideBackgroundDots,
    },
    dotsOptions: { color: design.fgColor, type: design.dotType, gradient },
    backgroundOptions: {
      color: design.transparentBg ? "transparent" : design.bgColor,
    },
    cornersSquareOptions: {
      color: design.cornerSquareColor,
      type: design.cornerSquareType,
    },
    cornersDotOptions: { color: design.cornerDotColor, type: design.cornerDotType },
  } as Record<string, unknown>;
}

export function useQrCode(design: QrDesign, size = 320) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const qrRef = useRef<AnyQr | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const mod = await import("qr-code-styling");
      if (cancelled) return;
      const QRCodeStyling = mod.default as unknown as new (o: Record<string, unknown>) => AnyQr;
      const instance = new QRCodeStyling(buildOptions(design, size));
      qrRef.current = instance;
      if (containerRef.current) {
        containerRef.current.innerHTML = "";
        instance.append(containerRef.current);
      }
      setReady(true);
    })();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!qrRef.current) return;
    qrRef.current.update(buildOptions(design, size));
  }, [design, size]);

  const download = useCallback(
    async (extension: "png" | "jpeg" | "svg" | "webp", name = "mhn-qr-generator") => {
      const mod = await import("qr-code-styling");
      const QRCodeStyling = mod.default as unknown as new (o: Record<string, unknown>) => AnyQr;
      const exportSize = design.size;
      const opts = buildOptions(design, exportSize);
      if (extension === "svg") opts["type"] = "svg";
      const instance = new QRCodeStyling(opts);
      const blob = await instance.getRawData(extension);
      if (!blob) return;

      let finalBlob: Blob = blob;
      if (design.shapeMask === "heart" && extension !== "svg") {
        finalBlob = (await applyHeartMask(finalBlob, design, extension)) ?? finalBlob;
      }
      if (design.frame !== "none" && extension !== "svg") {
        finalBlob = (await composeFrame(finalBlob, design, extension)) ?? finalBlob;
      }
      const url = URL.createObjectURL(finalBlob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${name}.${extension === "jpeg" ? "jpg" : extension}`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    },
    [design]
  );

  return { containerRef, download, ready };
}

async function applyHeartMask(
  blob: Blob,
  design: QrDesign,
  extension: "png" | "jpeg" | "webp"
): Promise<Blob | null> {
  const img = await blobToImage(blob);
  const canvas = document.createElement("canvas");
  canvas.width = img.width;
  canvas.height = img.height;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  if (!design.transparentBg) {
    ctx.fillStyle = design.bgColor;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }

  const s = img.width;
  const path = new Path2D(
    `M ${s * 0.5} ${s * 0.96} C ${s * -0.16} ${s * 0.56} ${s * 0.08} ${s * 0.02} ${s * 0.5} ${s * 0.3} C ${s * 0.92} ${s * 0.02} ${s * 1.16} ${s * 0.56} ${s * 0.5} ${s * 0.96} Z`
  );
  ctx.save();
  ctx.clip(path);
  ctx.drawImage(img, 0, 0);
  ctx.restore();

  return await new Promise((resolve) =>
    canvas.toBlob((b) => resolve(b), extension === "jpeg" ? "image/jpeg" : `image/${extension}`)
  );
}

async function composeFrame(
  blob: Blob,
  design: QrDesign,
  extension: "png" | "jpeg" | "webp"
): Promise<Blob | null> {
  const img = await blobToImage(blob);
  const pad = Math.round(design.size * 0.09);
  const caption = design.frameCaption?.trim();
  const captionH = caption && design.frame !== "circle" ? Math.round(design.size * 0.16) : 0;
  const w = img.width + pad * 2;
  const h = img.height + pad * 2 + captionH;
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  const radius = design.frame === "circle" ? w / 2 : design.frame === "badge" ? pad : pad * 0.7;

  ctx.fillStyle = design.frameColor;
  roundRect(ctx, 0, 0, w, h, radius);
  ctx.fill();

  ctx.fillStyle = design.transparentBg ? "#ffffff" : design.bgColor;
  roundRect(ctx, pad * 0.4, pad * 0.4, w - pad * 0.8, h - captionH - pad * 0.8, radius * 0.8);
  ctx.fill();

  ctx.drawImage(img, pad, pad);

  if (captionH) {
    ctx.fillStyle = "#ffffff";
    ctx.font = `bold ${Math.round(captionH * 0.42)}px system-ui, sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(caption!.toUpperCase(), w / 2, h - captionH / 2 - pad * 0.1);
  }

  return await new Promise((resolve) =>
    canvas.toBlob((b) => resolve(b), extension === "jpeg" ? "image/jpeg" : `image/${extension}`)
  );
}

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  const rr = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.arcTo(x + w, y, x + w, y + h, rr);
  ctx.arcTo(x + w, y + h, x, y + h, rr);
  ctx.arcTo(x, y + h, x, y, rr);
  ctx.arcTo(x, y, x + w, y, rr);
  ctx.closePath();
}

function blobToImage(blob: Blob): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const url = URL.createObjectURL(blob);
    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve(img);
    };
    img.onerror = reject;
    img.src = url;
  });
}
