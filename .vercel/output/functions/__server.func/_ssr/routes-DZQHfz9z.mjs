import { i as __toESM } from "../_runtime.mjs";
import { c as hardSummary, d as questionsInArch, f as searchQuestions, n as BANK_NOTE, o as categoryGroups, r as BANK_TOTAL, t as ARCHES } from "./bank-dTg2g6Kx.mjs";
import { J as require_react, S as require_jsx_runtime, b as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { i as useProgress, r as needsReview } from "./router-BWJuco03.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/routes-DZQHfz9z.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var searchEmpty = {
	mode: "traps",
	n: 20,
	arch: "",
	cat: "",
	id: 0,
	seed: 0
};
function Home() {
	const stats = useProgress((s) => s.stats);
	const exams = useProgress((s) => s.exams);
	const reset = useProgress((s) => s.reset);
	const [query, setQuery] = (0, import_react.useState)("");
	const [confirmReset, setConfirmReset] = (0, import_react.useState)(false);
	const groups = (0, import_react.useMemo)(() => categoryGroups(), []);
	const hits = (0, import_react.useMemo)(() => searchQuestions(query), [query]);
	const seen = Object.values(stats).filter((s) => s.seen > 0).length;
	const right = Object.values(stats).reduce((n, s) => n + s.right, 0);
	const attempts = right + Object.values(stats).reduce((n, s) => n + s.wrong, 0);
	const accuracy = attempts ? Math.round(right / attempts * 100) : 0;
	const review = Object.values(stats).filter(needsReview).length;
	const best = exams.reduce((n, e) => Math.max(n, e.score), 0);
	const hardSeen = hardSummary(stats);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "flex flex-col gap-6",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "rounded-xl bg-ink px-5 py-6 text-surface sm:px-7",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs tracking-wide text-surface/65",
						children: "115 年 6 月 30 日起 · 50 題選擇 · 30 分鐘"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
						className: "mt-2 text-2xl font-semibold leading-snug sm:text-3xl",
						children: "先把會錯的題目練到不會錯。"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "mt-3 max-w-xl text-sm leading-relaxed text-surface/75",
						children: [
							"正式考 50 題、每題 2 分、85 分及格，最多錯 7 題。其中約 5 題是危險感知影片。這裡用公路局",
							" ",
							BANK_TOTAL.toLocaleString(),
							" 題文字題庫練判斷，每題都寫出為什麼。"
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-5 flex flex-wrap gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: "/practice",
							search: {
								...searchEmpty,
								mode: "traps",
								n: 15
							},
							className: "inline-flex min-h-12 items-center rounded-lg bg-primary px-4 text-sm font-semibold text-surface no-underline",
							children: "易錯 15 題"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: "/exam",
							className: "inline-flex min-h-12 items-center rounded-lg bg-surface px-4 text-sm font-semibold text-ink no-underline",
							children: "模擬考 50 題"
						})]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "grid grid-cols-2 gap-3 sm:grid-cols-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stat, {
						label: "做過",
						value: String(seen),
						hint: `/ ${BANK_TOTAL}`
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stat, {
						label: "正確率",
						value: attempts ? `${accuracy}%` : "—",
						hint: attempts ? `${attempts} 次作答` : "還沒開始"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stat, {
						label: "待複習",
						value: String(review),
						hint: "錯比對多的題"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stat, {
						label: "最佳模擬",
						value: exams.length ? String(best) : "—",
						hint: exams.length ? "分" : "尚未應考"
					})
				]
			}),
			hardSeen.attempts > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "text-sm text-muted",
				children: [
					"易錯題正確率 ",
					hardSeen.rate,
					"%。數字題、否定題和標誌題決定能不能穩過 85。"
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "text-sm font-semibold",
				children: "三個架構"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ol", {
				className: "mt-3 grid gap-3",
				children: ARCHES.map((arch) => {
					const list = questionsInArch(arch.id);
					const done = list.filter((q) => (stats[q.id]?.seen ?? 0) > 0).length;
					const cats = groups.filter((g) => g.arch === arch.id);
					return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
						className: "rounded-xl bg-surface p-4 ring-1 ring-line sm:p-5",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-start justify-between gap-3",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "text-xs text-muted",
										children: [
											"架構",
											arch.numeral,
											" · ",
											arch.from,
											"–",
											arch.to
										]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
										className: "mt-1 font-semibold",
										children: arch.title
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "mt-1 text-sm text-muted",
										children: arch.blurb
									})
								] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "font-display text-2xl font-semibold tabular-nums text-primary",
									children: [done, /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "font-sans text-xs font-medium text-muted",
										children: ["/", list.length]
									})]
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "mt-3 h-1.5 overflow-hidden rounded-full bg-paper",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "h-full bg-primary",
									style: { width: `${Math.round(done / list.length * 100)}%` }
								})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "mt-3 flex flex-wrap gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
									to: "/practice",
									search: {
										...searchEmpty,
										mode: "arch",
										arch: arch.id,
										n: 20
									},
									className: "inline-flex min-h-10 items-center rounded-lg bg-good-soft px-3 text-sm font-medium text-primary no-underline",
									children: "抽 20 題"
								}), cats.map((cat) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
									to: "/practice",
									search: {
										...searchEmpty,
										mode: "category",
										cat: cat.name,
										n: 15
									},
									className: "inline-flex min-h-10 items-center rounded-lg bg-paper px-3 text-xs text-ink no-underline",
									children: [cat.name, /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "ml-1 tabular-nums text-faint",
										children: cat.count
									})]
								}, cat.name))]
							})
						]
					}, arch.id);
				})
			})] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "grid gap-3 sm:grid-cols-2",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Tool, {
						to: "/practice",
						search: {
							...searchEmpty,
							mode: "mistakes",
							n: 20
						},
						title: "錯題本",
						body: review ? `${review} 題還沒訂正。訂正一次就移出。` : "答錯的題會堆在這裡。"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Tool, {
						to: "/practice",
						search: {
							...searchEmpty,
							mode: "signs",
							n: 15
						},
						title: "標誌圖",
						body: "185 題看圖作答。形狀相近的最容易混。"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Tool, {
						to: "/practice",
						search: {
							...searchEmpty,
							mode: "unseen",
							n: 15
						},
						title: "還沒做過",
						body: "只抽這台裝置沒出現過的題。"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Tool, {
						to: "/sheet",
						title: "必背數字",
						body: "罰鍰、距離、速度、年限。選項故意放得很近。"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Tool, {
						to: "/hazard",
						title: "危險感知影片",
						body: "公路局 10 支影片。正式考大約抽 5 題。"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Tool, {
						to: "/practice",
						search: {
							...searchEmpty,
							mode: "bookmarks",
							n: 20
						},
						title: "收藏",
						body: "作答時按書籤，之後集中再看。"
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
					htmlFor: "q",
					className: "text-sm font-semibold",
					children: "搜題號或關鍵字"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
					id: "q",
					value: query,
					onChange: (e) => setQuery(e.target.value),
					placeholder: "例如 酒測、30公尺、42",
					className: "mt-2 h-12 w-full rounded-lg bg-surface px-3 text-sm ring-1 ring-line outline-none focus:ring-2 focus:ring-primary"
				}),
				query.trim() && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ul", {
					className: "mt-2 grid gap-2",
					children: [hits.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", {
						className: "text-sm text-muted",
						children: "沒有相符的題。"
					}), hits.map((q) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
						to: "/practice",
						search: {
							...searchEmpty,
							mode: "one",
							id: q.id,
							n: 1
						},
						className: "block rounded-lg bg-surface px-3 py-3 text-sm no-underline ring-1 ring-line",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "text-xs text-muted",
							children: ["題號 ", q.id]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "mt-0.5 block leading-relaxed",
							children: q.stem || q.options[q.answer - 1]
						})]
					}) }, q.id))]
				})
			] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("footer", {
				className: "border-t border-line pt-4 text-xs leading-relaxed text-faint",
				children: [
					"題目與答案整理自",
					BANK_NOTE,
					"，題號對得上官方題庫。解釋是依正確選項寫的讀書筆記，不是公路局釋義。進度只存在這台裝置。",
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "mt-3",
						children: confirmReset ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "flex flex-wrap items-center gap-2",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "清除這台裝置上的練習紀錄？" }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: () => {
										reset();
										setConfirmReset(false);
									},
									className: "min-h-10 text-bad",
									children: "清除"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: () => setConfirmReset(false),
									className: "min-h-10",
									children: "取消"
								})
							]
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: () => setConfirmReset(true),
							className: "min-h-10",
							children: "清除練習紀錄"
						})
					})
				]
			})
		]
	});
}
function Stat({ label, value, hint }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "rounded-xl bg-surface px-3 py-3 ring-1 ring-line",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-xs text-muted",
				children: label
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-1 font-display text-2xl font-semibold tabular-nums",
				children: value
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-xs text-faint",
				children: hint
			})
		]
	});
}
function Tool({ to, search, title, body }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
		to,
		search,
		className: "rounded-xl bg-surface p-4 no-underline ring-1 ring-line",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
			className: "font-semibold",
			children: title
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "mt-1 text-sm leading-relaxed text-muted",
			children: body
		})]
	});
}
//#endregion
export { Home as component };
