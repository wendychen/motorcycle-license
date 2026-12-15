import { i as __toESM } from "../_runtime.mjs";
import { u as pickExam } from "./bank-dTg2g6Kx.mjs";
import { J as require_react, S as require_jsx_runtime } from "../_libs/@tanstack/react-router+[...].mjs";
import { t as Session } from "./session-Cjys1F7D.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/exam-D4xcd-vV.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function ExamPage() {
	const [round, setRound] = (0, import_react.useState)(0);
	const [list, setList] = (0, import_react.useState)(null);
	(0, import_react.useEffect)(() => {
		setList(pickExam());
	}, [round]);
	const retake = () => {
		setList(null);
		setRound((n) => n + 1);
	};
	if (!list) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
		className: "text-sm text-muted",
		children: "正在組卷。"
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "flex flex-col gap-4",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "text-sm text-muted",
			children: "50 題 · 30 分鐘 · 每題 2 分 · 85 分及格。作答中不顯示對錯。"
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Session, {
			questions: list,
			mode: "exam",
			title: "模擬考",
			subtitle: "50 題 · 及格 85 分",
			onRetake: retake
		}, list.map((q) => q.id).join("-"))]
	});
}
//#endregion
export { ExamPage as component };
