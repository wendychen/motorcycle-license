import { a as HAZARD_VIDEOS } from "./bank-dTg2g6Kx.mjs";
import { S as require_jsx_runtime } from "../_libs/@tanstack/react-router+[...].mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/hazard-Cm4R5uhv.js
var import_jsx_runtime = require_jsx_runtime();
function HazardPage() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "flex flex-col gap-4",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
			className: "text-2xl font-semibold",
			children: "危險感知影片"
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "mt-2 text-sm leading-relaxed text-muted",
			children: "正式考約 5 題看影片再選答案，影片不在 1,090 題文字題庫裡。下面是公路局公布的 10 支練習片。看的時候先找：哪裡會突然有人、車從死角出來、前車為什麼慢下來。"
		})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ol", {
			className: "grid gap-4",
			children: HAZARD_VIDEOS.map((src, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
				className: "rounded-xl bg-surface p-4 ring-1 ring-line",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "text-sm font-semibold",
						children: ["影片 ", i + 1]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("video", {
						controls: true,
						preload: "none",
						playsInline: true,
						className: "mt-3 aspect-video w-full rounded-lg bg-ink",
						src
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
						href: src,
						target: "_blank",
						rel: "noreferrer",
						className: "mt-2 inline-flex min-h-11 items-center text-sm text-primary",
						children: "若畫面空白，改開公路局原始檔"
					})
				]
			}, src))
		})]
	});
}
//#endregion
export { HazardPage as component };
