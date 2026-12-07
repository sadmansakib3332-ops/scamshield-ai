export function RedactedText({ text }: { text: string }) {
  const parts = text.split(/(\[REDACTED_[A-Z0-9_]+\])/g);
  return (
    <>
      {parts.map((part, index) =>
        /^\[REDACTED_[A-Z0-9_]+\]$/.test(part) ? (
          <code key={`${index}-${part}`} className="pii-token">
            {part}
          </code>
        ) : (
          <span key={index}>{part}</span>
        ),
      )}
    </>
  );
}
