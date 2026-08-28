import { Ticket } from "lucide-react";

type View = "generator" | "templates" | "guides";

export default function Header({ view, setView }: { view: View; setView: (v: View) => void }) {
  const links: { id: View; label: string }[] = [
    { id: "generator", label: "Generator" },
    { id: "templates", label: "Templates" },
    { id: "guides", label: "Guides" },
  ];
  return (
    <header className="flex items-center justify-between flex-wrap gap-3 mb-7">
      <div className="flex items-center gap-2.5">
        <Ticket size={22} strokeWidth={1.5} />
        <span className="text-2xl font-bold tracking-tight font-display">MHN QR Generator</span>
      </div>
      <nav className="flex items-center gap-1 font-mono text-xs uppercase tracking-wider">
        {links.map((l) => (
          <button
            key={l.id}
            onClick={() => setView(l.id)}
            className={`px-3 py-1.5 border-[1.5px] ${
              view === l.id ? "bg-ink text-paper border-ink" : "border-transparent text-[#55524A] hover:border-ink/30"
            }`}
          >
            {l.label}
          </button>
        ))}
      </nav>
    </header>
  );
}
