import { contentTypes, type ContentType, type ContentValues } from "../lib/design";

interface Props {
  type: ContentType;
  values: ContentValues;
  onChange: (values: ContentValues) => void;
}

export default function ContentForm({ type, values, onChange }: Props) {
  const def = contentTypes.find((t) => t.id === type);
  if (!def) return null;

  return (
    <div className="grid gap-3.5">
      {def.fields.map((f) => (
        <div key={f.key}>
          <label className="mhn-label">{f.label}</label>
          {f.multiline ? (
            <textarea
              className="mhn-input"
              rows={3}
              value={values[f.key] ?? ""}
              placeholder={f.placeholder}
              onChange={(e) => onChange({ ...values, [f.key]: e.target.value })}
            />
          ) : (
            <input
              className="mhn-input"
              value={values[f.key] ?? ""}
              placeholder={f.placeholder}
              onChange={(e) => onChange({ ...values, [f.key]: e.target.value })}
            />
          )}
        </div>
      ))}
    </div>
  );
}

export { contentTypes };
