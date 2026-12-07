import { ShieldCheck, Copy } from "lucide-react";
import { toast } from "sonner";
export function SafetyActionsCard({ actions }: { actions: string[] }) {
  return (
    <section className="safety-card">
      <div className="safety-heading">
        <h3>
          <ShieldCheck size={17} />
          Your next safe steps
        </h3>
        <button
          type="button"
          className="icon-button"
          aria-label="Copy safety advice"
          onClick={async () => {
            try {
              await navigator.clipboard.writeText(actions.join("\n"));
              toast.success("Safety advice copied.");
            } catch {
              toast.error("Clipboard unavailable.");
            }
          }}
        >
          <Copy size={14} />
        </button>
      </div>
      <ul>
        {actions.map((action, i) => (
          <li key={`${i}-${action}`}>
            <label>
              <input type="checkbox" />
              <span>{action}</span>
            </label>
          </li>
        ))}
      </ul>
    </section>
  );
}
