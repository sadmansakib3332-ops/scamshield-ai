import { Copy, Link2 } from "lucide-react";
import { toast } from "sonner";
export function ExtractedUrlChip({ url }: { url: string }) {
  return (
    <div className="url-chip">
      <Link2 size={14} />
      <code>{url}</code>
      <button
        type="button"
        className="icon-button"
        aria-label={`Copy URL ${url}`}
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(url);
            toast.success("URL copied. Open suspicious links with caution.");
          } catch {
            toast.error("Clipboard unavailable. Select the URL to copy it.");
          }
        }}
      >
        <Copy size={14} />
      </button>
    </div>
  );
}
