import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Radar, RefreshCw, Check, Globe2 } from "lucide-react";
import { adminApi } from "../../api/admin";
import { errorMessage, isMockMode } from "../../api/client";
import { KineticText } from "../motion/SpectorMotion";
import { toast } from "sonner";
export function ThreatFeedControl({ syncedAt }: { syncedAt: string }) {
  const queryClient = useQueryClient();
  const mutation = useMutation({
    mutationFn: adminApi.sync,
    onSuccess: async (data) => {
      await queryClient.invalidateQueries({ queryKey: ["admin"] });
      toast.success(
        `${data.synced_count.toLocaleString()} ${isMockMode ? "sample" : "threat"} indicators synced.`,
      );
    },
    onError: (e) => toast.error(errorMessage(e)),
  });
  return (
    <section className="threat-feeds">
      <div className="feed-heading">
        <span className="feature-icon">
          <Radar size={25} />
        </span>
        <div>
          <h2>Ahead of emerging threats.</h2>
          <p>Keep your blocklists up to date with external threat intelligence.</p>
        </div>
      </div>
      <div className="feed-cards">
        {["PhishTank", "OpenPhish"].map((name) => (
          <div className="panel feed-card" key={name}>
            <Globe2 size={24} />
            <h3>{name}</h3>
            <span className="privacy-badge">
              <Check size={12} />
              {isMockMode ? "Sample feed" : "Configured feed"}
            </span>
            <p>Phishing URL intelligence</p>
          </div>
        ))}
      </div>
      <p className="tiny-note">
        Last sync: {new Date(syncedAt).toLocaleString()}
        {isMockMode && " · Simulated preview data"}
      </p>
      <button
        type="button"
        className="primary-button"
        disabled={mutation.isPending}
        onClick={() => mutation.mutate()}
      >
        <RefreshCw className={mutation.isPending ? "spin" : ""} size={16} />
        <KineticText
          text={mutation.isPending ? "Syncing threat feeds…" : "Sync PhishTank & OpenPhish Feeds"}
        />
      </button>
    </section>
  );
}
