import type { QrDesign } from "../lib/design";

export function QrFrame({ design, children }: { design: QrDesign; children: React.ReactNode }) {
  if (design.frame === "none") {
    return <div className="inline-block">{children}</div>;
  }

  const isCircle = design.frame === "circle";
  return (
    <div
      className="inline-flex flex-col items-center gap-2 p-3"
      style={{
        backgroundColor: design.frameColor,
        borderRadius: isCircle ? "9999px" : design.frame === "badge" ? "1.25rem" : "1rem",
      }}
    >
      <div
        className="overflow-hidden"
        style={{
          backgroundColor: design.transparentBg ? "#ffffff" : design.bgColor,
          borderRadius: isCircle ? "9999px" : "0.75rem",
          padding: isCircle ? "0.75rem" : 0,
        }}
      >
        {children}
      </div>
      {!isCircle && design.frameCaption?.trim() ? (
        <span className="pb-1 text-sm font-bold tracking-[0.18em] text-white font-mono">
          {design.frameCaption.toUpperCase()}
        </span>
      ) : null}
    </div>
  );
}
