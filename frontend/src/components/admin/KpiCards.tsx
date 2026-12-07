import { ScanLine, ShieldAlert, Flag, Radar, ArrowUpRight } from "lucide-react";
import type { Analytics } from "../../api/types";
import { CountUp, RevealBlock } from "../motion/SpectorMotion";

export function KpiCards({ data }: { data: Analytics }) {
  return (
    <div className="kpi-grid">
      {[
        {
          title: "Total scans",
          value: data.total_scans,
          icon: ScanLine,
          note: "All-time scans",
          color: "primary",
        },
        {
          title: "High-risk detections",
          value: data.risk_breakdown.high,
          icon: ShieldAlert,
          note: "Threats identified",
          color: "danger",
        },
        {
          title: "Pending reports",
          value: data.pending_reports,
          icon: Flag,
          note: "Awaiting your review",
          color: "warning",
        },
        {
          title: "Active threat indicators",
          value: data.active_threat_indicators,
          icon: Radar,
          note: "Across connected feeds",
          color: "success",
        },
      ].map(({ title, value, icon: Icon, note, color }, idx) => (
        <RevealBlock key={title} immediate stagger={idx} className="panel kpi-card">
          <div>
            <span>{title}</span>
            <Icon size={18} className={`text-${color}`} />
          </div>
          <strong>
            <CountUp value={value} />
          </strong>
          <p>
            <ArrowUpRight size={13} />
            {note}
          </p>
        </RevealBlock>
      ))}
    </div>
  );
}
