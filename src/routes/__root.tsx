import { createRootRoute, HeadContent, Outlet, Scripts } from "@tanstack/react-router";
import { Shell } from "@/components/shell";
import { MESSAGES, useLocale } from "@/i18n";
import { getLocale, htmlLang } from "@/i18n/locale";
import appCss from "../styles.css?url";

export const Route = createRootRoute({
  beforeLoad: () => ({ locale: getLocale() }),
  head: ({ match }) => {
    const t = MESSAGES[match.context.locale];
    return {
      meta: [
        { charSet: "utf-8" },
        { name: "viewport", content: "width=device-width, initial-scale=1" },
        { title: t.meta.title },
        { name: "description", content: t.meta.description },
        { name: "theme-color", content: "#0b7a4b" },
        { property: "og:type", content: "website" },
        { property: "og:title", content: t.meta.title },
        { property: "og:description", content: t.meta.ogDescription },
        { property: "og:image", content: "/og.jpg" },
        { name: "twitter:card", content: "summary_large_image" },
      ],
      links: [
        { rel: "icon", type: "image/svg+xml", href: "/favicon.svg" },
        { rel: "stylesheet", href: appCss },
        { rel: "preconnect", href: "https://fonts.googleapis.com" },
        { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
        {
          rel: "stylesheet",
          href: "https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,560;9..144,680&family=Noto+Sans+TC:wght@400;500;600;700&display=swap",
        },
      ],
    };
  },
  component: RootDocument,
});

function RootDocument() {
  const locale = useLocale();
  return (
    <html lang={htmlLang(locale)}>
      <head>
        <HeadContent />
      </head>
      <body>
        <Shell>
          <Outlet />
        </Shell>
        <Scripts />
      </body>
    </html>
  );
}
