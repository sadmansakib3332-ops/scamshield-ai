import { useEffect, useState } from "react";
import { Check, LoaderCircle, LockKeyhole, Radar, Sparkles } from "lucide-react";
export function ScanProgressSteps() {
  const [step, setStep] = useState(0);
  useEffect(() => {
    const timer = setInterval(() => setStep((s) => Math.min(s + 1, 2)), 480);
    return () => clearInterval(timer);
  }, []);
  return (
    <div className="progress-panel animate-fade-in" role="status">
      <div className="scanning-orb">
        <Radar size={36} />
      </div>
      <h2>Looking out for you</h2>
      <p>We’re carefully checking your content.</p>
      <div className="progress-steps">
        {[
          { label: "1. Masking sensitive PII", icon: LockKeyhole },
          { label: "2. Checking threat feeds", icon: Radar },
          { label: "3. Groq AI multilingual reasoning", icon: Sparkles },
        ].map(({ label, icon: Icon }, i) => (
          <div key={label} className={i <= step ? "current" : ""}>
            {i < step ? (
              <Check size={17} />
            ) : i === step ? (
              <LoaderCircle className="spin" size={17} />
            ) : (
              <Icon size={17} />
            )}
            <span>{label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
