import { i as __toESM } from "../_runtime.mjs";
import { l as numberCards, t as ARCHES } from "./bank-dTg2g6Kx.mjs";
import { J as require_react, S as require_jsx_runtime, b as Link } from "../_libs/@tanstack/react-router+[...].mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/sheet-ClC0v44s.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function SheetPage() {
	const cards = (0, import_react.useMemo)(() => numberCards(), []);
	const [query, setQuery] = (0, import_react.useState)("");
	const q = query.trim();
	const filtered = q ? cards.filter((card) => {
		return `${card.q.id} ${card.q.stem} ${card.q.category} ${card.keep.join(" ")} ${card.q.options[card.q.answer - 1]}`.includes(q);
	}) : cards;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "flex flex-col gap-4",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "text-2xl font-semibold",
				children: "必背數字"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "mt-2 text-sm leading-relaxed text-muted",
				children: [
					"這些題的選項只差一個數字或年限。先記正解裡的數字，再回去看整題。共 ",
					cards.length,
					" 題。"
				]
			})] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
				value: query,
				onChange: (e) => setQuery(e.target.value),
				placeholder: "搜 酒、公尺、罰鍰、年",
				"aria-label": "搜尋數字題",
				className: "h-12 w-full rounded-lg bg-surface px-3 text-sm ring-1 ring-line outline-none focus:ring-2 focus:ring-primary"
			}),
			ARCHES.map((arch) => {
				const rows = filtered.filter((card) => card.q.arch === arch.id);
				if (!rows.length) return null;
				const byCat = /* @__PURE__ */ new Map();
				for (const row of rows) {
					const list = byCat.get(row.q.category) ?? [];
					list.push(row);
					byCat.set(row.q.category, list);
				}
				return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
					className: "text-sm font-semibold",
					children: [
						"架構",
						arch.numeral,
						" · ",
						arch.title
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "mt-2 grid gap-2",
					children: [...byCat.entries()].map(([name, list]) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("details", {
						className: "rounded-xl bg-surface ring-1 ring-line",
						open: !!q,
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("summary", {
							className: "cursor-pointer list-none px-4 py-3 text-sm font-medium",
							children: [name, /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "ml-2 tabular-nums text-faint",
								children: list.length
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
							className: "grid gap-px border-t border-line bg-line",
							children: list.map((card) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
								className: "bg-surface px-4 py-3",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-baseline justify-between gap-3",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "font-display text-xl font-semibold text-primary",
											children: card.keep.join(" / ")
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
											to: "/practice",
											search: {
												mode: "one",
												n: 1,
												arch: "",
												cat: "",
												id: card.q.id,
												seed: 0
											},
											className: "shrink-0 text-xs text-muted no-underline",
											children: ["題號 ", card.q.id]
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "mt-1 text-sm leading-relaxed",
										children: card.q.stem || card.q.options[card.q.answer - 1]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "mt-1 text-xs text-faint",
										children: ["不要記成 ", card.decoys.join("、")]
									})
								]
							}, card.q.id))
						})]
					}, name))
				})] }, arch.id);
			}),
			!filtered.length && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-muted",
				children: "沒有相符的數字題。"
			})
		]
	});
}
//#endregion
export { SheetPage as component };
