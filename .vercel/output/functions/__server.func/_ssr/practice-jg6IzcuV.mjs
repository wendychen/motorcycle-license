import { i as __toESM } from "../_runtime.mjs";
import { p as selectQuestions, t as ARCHES } from "./bank-dTg2g6Kx.mjs";
import { J as require_react, S as require_jsx_runtime, b as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { i as useProgress, n as Route$1 } from "./router-BWJuco03.mjs";
import { t as Session } from "./session-Cjys1F7D.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/practice-jg6IzcuV.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var TITLES = {
	traps: "易錯專練",
	mistakes: "錯題本",
	signs: "標誌圖",
	unseen: "還沒做過",
	bookmarks: "收藏",
	arch: "架構練習",
	category: "分類練習",
	random: "隨機練習",
	one: "單題"
};
function PracticePage() {
	const search = Route$1.useSearch();
	const [list, setList] = (0, import_react.useState)(null);
	(0, import_react.useEffect)(() => {
		const { stats, bookmarks } = useProgress.getState();
		setList(selectQuestions({
			mode: search.mode,
			arch: search.arch,
			cat: search.cat,
			id: search.id,
			n: search.n,
			stats,
			bookmarks
		}));
	}, [
		search.mode,
		search.arch,
		search.cat,
		search.n,
		search.id,
		search.seed
	]);
	const arch = ARCHES.find((a) => a.id === search.arch);
	const subtitle = search.mode === "arch" ? arch?.title ?? "架構" : search.mode === "category" ? search.cat || "分類" : search.mode === "one" ? `題號 ${search.id}` : `${search.n} 題，答完立刻看解釋`;
	if (!list) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
		className: "text-sm text-muted",
		children: "正在抽題。"
	});
	if (!list.length) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "rounded-xl bg-surface p-5 ring-1 ring-line",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h1", {
				className: "text-lg font-semibold",
				children: [TITLES[search.mode], "是空的"]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-2 text-sm leading-relaxed text-muted",
				children: search.mode === "mistakes" ? "目前沒有「錯比對多」的題。答錯之後會出現在這裡，訂正一次就移出。" : search.mode === "bookmarks" ? "作答時按書籤，收藏的題會集中在這裡。" : search.mode === "unseen" ? "這台裝置上的題都做過了。可以回頭刷易錯，或直接模擬考。" : "這個範圍沒有題目。"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
				to: "/practice",
				search: {
					mode: "traps",
					n: 15,
					arch: "",
					cat: "",
					id: 0,
					seed: Date.now()
				},
				className: "mt-4 inline-flex min-h-11 items-center rounded-lg bg-primary px-4 text-sm font-medium text-surface no-underline",
				children: "去易錯專練"
			})
		]
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Session, {
		questions: list,
		mode: "practice",
		title: TITLES[search.mode],
		subtitle
	}, list.map((q) => q.id).join("-"));
}
//#endregion
export { PracticePage as component };
