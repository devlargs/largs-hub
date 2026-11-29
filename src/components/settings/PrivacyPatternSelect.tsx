import {
  PRIVACY_PATTERNS,
  getPrivacyPattern,
  type PrivacyPatternId,
} from "@shared/privacyPatterns";

// The pattern picker for the privacy cover, with a swatch of the chosen
// pattern drawn from the same CSS main injects, over the cover's own colour.
export default function PrivacyPatternSelect({
  value,
  onChange,
}: {
  value: PrivacyPatternId;
  onChange: (pattern: PrivacyPatternId) => void;
}) {
  const pattern = getPrivacyPattern(value);
  return (
    <div className="flex items-center gap-2">
      <div
        aria-hidden
        className="rounded-md"
        style={{
          width: 28,
          height: 28,
          backgroundColor: "#181825",
          backgroundImage: pattern.image || undefined,
          backgroundSize: pattern.size || undefined,
          border: "1px solid var(--border)",
        }}
      />
      <select
        aria-label="Cover pattern"
        value={pattern.id}
        onChange={(e) => onChange(getPrivacyPattern(e.target.value).id)}
        className="text-sm rounded-lg cursor-pointer outline-none"
        style={{
          padding: "6px 10px",
          backgroundColor: "var(--sidebar-hover)",
          color: "var(--text-primary)",
          border: "1px solid var(--border)",
        }}
      >
        {PRIVACY_PATTERNS.map((p) => (
          <option key={p.id} value={p.id}>
            {p.label}
          </option>
        ))}
      </select>
    </div>
  );
}
