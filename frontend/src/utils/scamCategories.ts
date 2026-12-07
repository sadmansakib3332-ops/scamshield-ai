export const scamCategories = [
  "Delivery Phishing",
  "Mobile Financial Fraud",
  "Investment Scam",
  "Credential Theft",
  "Lottery Scam",
];
export function formatScamCategory(category: string): string {
  if (!category.includes("_")) return category;
  return category
    .split("_")
    .filter(Boolean)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}
