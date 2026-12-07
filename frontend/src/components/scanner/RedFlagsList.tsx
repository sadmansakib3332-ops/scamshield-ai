import type { CSSProperties } from "react";
import { Flag, CircleAlert } from "lucide-react";

export function RedFlagsList({ flags }: { flags: string[] }) {
  return (
    <section className="result-section">
      <h3>
        <Flag size={16} />
        What raised a red flag
      </h3>
      {flags.length ? (
        <ul className="red-flags">
          {flags.map((flag, i) => (
            <li key={`${i}-${flag}`} style={{ "--stagger-index": i } as CSSProperties}>
              <CircleAlert size={15} />
              <span>{flag}</span>
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-muted-foreground">No common red flags detected in this content.</p>
      )}
    </section>
  );
}
