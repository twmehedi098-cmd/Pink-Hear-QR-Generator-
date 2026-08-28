const GUIDES = [
  {
    title: "Choosing the right content type",
    body: "Use URL for a link to a site, vCard for a contact card people can save straight to their phone, WiFi to let guests join a network without typing a password, and Event for a calendar invite. Text is best for anything freeform.",
  },
  {
    title: "Picking an error-correction level",
    body: "Higher error correction (Q or H) makes the code more resistant to smudges, curves, and damage — and is required if you're adding a logo. Lower levels (L or M) produce a slightly simpler-looking code, which can help on very small prints.",
  },
  {
    title: "Adding a logo without breaking the scan",
    body: "Keep the logo under ~30% of the code's area and switch on 'hide dots behind logo'. Error correction is raised to H automatically when a logo is added — that's what keeps it scannable.",
  },
  {
    title: "Frames and captions",
    body: "A frame with a 'SCAN ME' caption is useful on posters or flyers, where the code needs to catch the eye from a distance. Skip the frame for tight spaces like business cards or product packaging.",
  },
  {
    title: "Testing before you print",
    body: "Always scan a test print (not just the on-screen preview) from the actual distance and lighting it will be used in — screen brightness and printer contrast can behave differently.",
  },
];

const FAQS = [
  {
    q: "Are these QR codes free for commercial use?",
    a: "Yes. Everything you generate here is yours — use it on packaging, posters, menus, business cards, or anywhere else, with no attribution required.",
  },
  {
    q: "Do the QR codes expire?",
    a: "No. MHN QR Generator produces static codes — the data is encoded directly in the image, with no redirect or tracking service that could be switched off later.",
  },
  {
    q: "Why is my exported code cropped strangely?",
    a: "Check the shape mask setting — 'Heart' clips the code to a heart outline, which trades some scan margin for looks. Switch it back to 'None' for maximum reliability.",
  },
];

export default function GuidesView() {
  return (
    <div className="border-[1.5px] border-ink bg-[#FBF8F0] shadow-[6px_6px_0_rgba(22,22,21,0.9)] p-6">
      <h2 className="text-xl font-bold font-display mb-1">Guides</h2>
      <p className="font-mono text-xs text-[#55524A] mb-5">Short answers to get a clean, scannable code.</p>

      <div className="grid gap-4 mb-8">
        {GUIDES.map((g) => (
          <div key={g.title} className="border-t border-ink/15 pt-4 first:border-t-0 first:pt-0">
            <h3 className="font-mono text-xs font-bold uppercase tracking-wide mb-1.5">{g.title}</h3>
            <p className="text-sm leading-relaxed text-[#3a3934]">{g.body}</p>
          </div>
        ))}
      </div>

      <h3 className="font-mono text-xs font-bold uppercase tracking-wide mb-3 border-t border-ink/15 pt-4">FAQ</h3>
      <div className="grid gap-4">
        {FAQS.map((f) => (
          <div key={f.q}>
            <p className="font-mono text-[11px] font-bold mb-1">{f.q}</p>
            <p className="text-sm leading-relaxed text-[#3a3934]">{f.a}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
