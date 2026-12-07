import { createFileRoute } from "@tanstack/react-router";
import { LandingPage } from "../components/layout/LandingPage";

const SITE_URL = "https://scamshield.ai";
const PAGE_URL = `${SITE_URL}/`;
const OG_IMAGE_URL = `${SITE_URL}/og-image.svg`;
const PAGE_TITLE = "ScamShield AI: Privacy-First Scam & Phishing Detection";
const PAGE_DESCRIPTION =
  "Detect phishing links, SMS fraud, and suspicious emails in English & Bengali. ScamShield AI masks personal data first and explains scam signals clearly.";

const STRUCTURED_DATA = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": `${SITE_URL}/#organization`,
      name: "ScamShield AI",
      url: PAGE_URL,
      logo: {
        "@type": "ImageObject",
        url: `${SITE_URL}/favicon.svg`,
      },
      description:
        "Privacy-first scam and phishing detection platform supporting English and Bengali messages, SMS alerts, emails, and suspicious URLs.",
      sameAs: [
        "https://openphish.com/",
        "https://phishtank.org/",
        "https://safebrowsing.google.com/",
      ],
    },
    {
      "@type": "WebSite",
      "@id": `${SITE_URL}/#website`,
      url: PAGE_URL,
      name: "ScamShield AI",
      inLanguage: ["en", "bn"],
      publisher: { "@id": `${SITE_URL}/#organization` },
    },
    {
      "@type": "SoftwareApplication",
      "@id": `${SITE_URL}/#software`,
      name: "ScamShield AI",
      applicationCategory: "SecurityApplication",
      operatingSystem: "Web",
      url: PAGE_URL,
      inLanguage: ["en", "bn"],
      description: PAGE_DESCRIPTION,
      author: { "@id": `${SITE_URL}/#organization` },
      publisher: { "@id": `${SITE_URL}/#organization` },
      offers: {
        "@type": "Offer",
        price: "0",
        priceCurrency: "USD",
      },
    },
    {
      "@type": "BreadcrumbList",
      "@id": `${SITE_URL}/#breadcrumb`,
      itemListElement: [
        {
          "@type": "ListItem",
          position: 1,
          name: "Home",
          item: PAGE_URL,
        },
        {
          "@type": "ListItem",
          position: 2,
          name: "Privacy-First Scam & Phishing Detection",
          item: `${SITE_URL}/#trust-guarantees`,
        },
      ],
    },
    {
      "@type": "WebPage",
      "@id": `${SITE_URL}/#webpage`,
      url: PAGE_URL,
      name: PAGE_TITLE,
      description: PAGE_DESCRIPTION,
      inLanguage: "en",
      datePublished: "2026-12-01",
      dateModified: "2026-12-08",
      isPartOf: { "@id": `${SITE_URL}/#website` },
      about: { "@id": `${SITE_URL}/#software` },
      author: { "@id": `${SITE_URL}/#organization` },
      publisher: { "@id": `${SITE_URL}/#organization` },
      breadcrumb: { "@id": `${SITE_URL}/#breadcrumb` },
    },
    {
      "@type": "HowTo",
      "@id": `${SITE_URL}/#howto`,
      name: "How to check a suspicious message or link with ScamShield AI",
      description:
        "Three-step privacy-first pipeline to mask personal details, verify threat intelligence feeds, and analyze scam signals in English and Bengali.",
      step: [
        {
          "@type": "HowToStep",
          position: 1,
          name: "Personal details masked first",
          text: "Phone numbers, OTP codes, email addresses, and account digits are stripped to redacted tokens before storage or AI analysis.",
        },
        {
          "@type": "HowToStep",
          position: 2,
          name: "Threat intelligence verified",
          text: "Extracted links are matched against community blocklists, OpenPhish/PhishTank feeds, Google Safe Browsing, and URL heuristics without opening the link.",
        },
        {
          "@type": "HowToStep",
          position: 3,
          name: "English & বাংলা reasoning",
          text: "Detects social engineering cues, resists prompt injection, and explains red flags and safe next steps in the message's own language.",
        },
      ],
    },
    {
      "@type": "FAQPage",
      "@id": `${SITE_URL}/#faq`,
      mainEntity: [
        {
          "@type": "Question",
          name: "What is ScamShield AI and who should use it?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "ScamShield AI is a privacy-first scam and phishing detection web application built for everyday consumers, mobile financial service users, online shoppers, and moderation teams checking suspicious SMS alerts, emails, and URLs in English and Bengali.",
          },
        },
        {
          "@type": "Question",
          name: "How do I check a suspicious bKash, SMS, or delivery link safely?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "Copy the suspicious text or URL without opening the link, paste it into the ScamShield AI scanner, and run analysis. ScamShield extracts URLs as non-clickable code blocks and checks them against OpenPhish, PhishTank, Google Safe Browsing, and URL heuristics.",
          },
        },
        {
          "@type": "Question",
          name: "Should I paste messages that still contain my phone number or OTP?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "ScamShield AI automatically replaces phone numbers, OTP codes, email addresses, and account digits with tokens like [REDACTED_OTP] and [REDACTED_PHONE] before storage or AI inference, though you should still never include passwords.",
          },
        },
        {
          "@type": "Question",
          name: "How long does ScamShield AI keep my scan history?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "All scan records automatically expire and are scheduled for deletion 7 days after creation. You can also delete individual scans or clear your entire scan history at any time.",
          },
        },
        {
          "@type": "Question",
          name: "Does ScamShield AI support Bengali (বাংলা) scam messages?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "Yes. ScamShield AI detects both English and Bengali messages, flags mobile financial fraud and prompt manipulation attempts, and returns red flags and recommended safety actions in the message's own language.",
          },
        },
      ],
    },
  ],
};

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: PAGE_TITLE },
      { name: "description", content: PAGE_DESCRIPTION },
      { name: "robots", content: "index, follow" },
      { property: "og:title", content: PAGE_TITLE },
      { property: "og:description", content: PAGE_DESCRIPTION },
      { property: "og:type", content: "website" },
      { property: "og:url", content: PAGE_URL },
      { property: "og:image", content: OG_IMAGE_URL },
      { property: "og:image:alt", content: "ScamShield AI privacy-first scam detection preview" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:title", content: PAGE_TITLE },
      { name: "twitter:description", content: PAGE_DESCRIPTION },
      { name: "twitter:image", content: OG_IMAGE_URL },
    ],
    links: [{ rel: "canonical", href: PAGE_URL }],
    scripts: [
      {
        type: "application/ld+json",
        children: JSON.stringify(STRUCTURED_DATA),
      },
    ],
  }),
  component: LandingPage,
});
