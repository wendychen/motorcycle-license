import { createRootRoute, HeadContent, Outlet, Scripts } from "@tanstack/react-router";
import { Shell } from "@/components/shell";
import appCss from "../styles.css?url";

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "機車筆試練習" },
      {
        name: "description",
        content:
          "台灣機車駕照筆試練習，使用公路局 115.1 版 808 題文字題庫；完整新制題庫共 1,050 題，正式筆試 50 題含 15 題危險感知題。",
      },
      { name: "theme-color", content: "#0b7a4b" },
      { property: "og:type", content: "website" },
      { property: "og:title", content: "機車筆試練習" },
      {
        property: "og:description",
        content: "公路局 115.1 版機車筆試題庫 808 題，易錯題、錯題本與正式配比模擬。",
      },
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
  }),
  component: () => (
    <html lang="zh-Hant-TW">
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
  ),
});
