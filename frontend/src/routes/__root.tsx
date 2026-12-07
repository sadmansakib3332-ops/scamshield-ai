import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  HeadContent,
  Scripts,
  type ErrorComponentProps,
} from "@tanstack/react-router";
import { useEffect, type ReactNode } from "react";

import { AuthProvider } from "../context/AuthContext";
import { Toaster } from "../components/ui/sonner";
import { ScrollProgressBar, SpectorCursor } from "../components/motion/SpectorMotion";
import appCss from "../styles.css?url";
import { reportLovableError } from "../lib/lovable-error-reporting";

function NotFoundComponent() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-[16px]">
      <div className="max-w-md text-center panel p-[28px]">
        <p className="eyebrow justify-center">
          <span className="status-dot" />
          ERROR 404
        </p>
        <h1 className="text-[64px] leading-[70.4px] font-bold tracking-tight text-foreground">
          404
        </h1>
        <h2 className="mt-[12px] text-[22px] leading-[26.4px] font-semibold text-foreground">
          Page not found
        </h2>
        <p className="mt-[8px] text-[14px] leading-[22.4px] text-muted-foreground">
          The page you&apos;re looking for doesn&apos;t exist or has been moved.
        </p>
        <div className="mt-[24px]">
          <Link to="/" className="primary-button">
            Go home
          </Link>
        </div>
      </div>
    </div>
  );
}

function ErrorComponent({ error, reset }: ErrorComponentProps) {
  console.error(error);
  const router = useRouter();
  useEffect(() => {
    reportLovableError(error, { boundary: "tanstack_root_error_component" });
  }, [error]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-[16px]">
      <div className="max-w-md text-center panel p-[28px]">
        <h1 className="text-[22px] leading-[26.4px] font-semibold tracking-tight text-foreground">
          This page didn&apos;t load
        </h1>
        <p className="mt-[8px] text-[14px] leading-[22.4px] text-muted-foreground">
          Something went wrong on our end. You can try refreshing or head back home.
        </p>
        <div className="mt-[24px] flex flex-wrap justify-center gap-[8px]">
          <button
            type="button"
            onClick={() => {
              router.invalidate();
              reset();
            }}
            className="primary-button"
          >
            Try again
          </button>
          <a href="/" className="secondary-button">
            Go home
          </a>
        </div>
      </div>
    </div>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "ScamShield AI" },
      { name: "description", content: "Privacy-first scam detection in English and Bengali." },
      { name: "author", content: "ScamShield AI" },
      { property: "og:title", content: "ScamShield AI" },
      {
        property: "og:description",
        content: "Privacy-first scam detection in English and Bengali.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [
      {
        rel: "stylesheet",
        href: appCss,
      },
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=Figtree:wght@400;500;600;700&family=Fragment+Mono:ital@0;1&family=Inter:wght@400;500;600;700&family=Noto+Sans+Bengali:wght@400;500;600;700&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap",
      },
      { rel: "icon", href: "/favicon.svg", type: "image/svg+xml" },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <head>
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();

  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <ScrollProgressBar />
        <SpectorCursor />
        <Outlet />
        <Toaster theme="light" position="bottom-right" />
      </AuthProvider>
    </QueryClientProvider>
  );
}
