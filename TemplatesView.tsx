import { templates } from "../lib/design";
import TemplateThumb from "./TemplateThumb";

export default function TemplatesView({ onUse }: { onUse: (id: string) => void }) {
  return (
    <div className="border-[1.5px] border-ink bg-[#FBF8F0] shadow-[6px_6px_0_rgba(22,22,21,0.9)] p-6">
      <h2 className="text-xl font-bold font-display mb-1">Templates</h2>
      <p className="font-mono text-xs text-[#55524A] mb-5">
        Pick a starting style, then fine-tune it in the Generator tab.
      </p>
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
        {templates.map((t) => (
          <button
            key={t.id}
            onClick={() => onUse(t.id)}
            className="text-left border-[1.5px] border-ink bg-[#FBF8F0] hover:-translate-y-0.5 transition-transform"
          >
            <TemplateThumb template={t} />
            <div className="p-2.5 border-t border-ink/20">
              <div className="font-mono text-[11px] font-bold uppercase tracking-wide">{t.name}</div>
              <div className="font-mono text-[10px] text-[#8a867a] mt-0.5 leading-snug">{t.description}</div>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}
