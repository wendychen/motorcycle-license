import { i as __toESM } from "../_runtime.mjs";
import { i as EXAM_SECONDS, s as explain, t as ARCHES } from "./bank-dTg2g6Kx.mjs";
import { J as require_react, S as require_jsx_runtime, b as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { a as Flag, c as Bookmark, o as ChevronRight, s as ChevronLeft } from "../_libs/lucide-react.mjs";
import { a as cn, i as useProgress } from "./router-BWJuco03.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/session-Cjys1F7D.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function pad(n) {
	return String(n).padStart(2, "0");
}
function Session({ questions, mode, title, subtitle, onRetake }) {
	const exam = mode === "exam";
	const record = useProgress((s) => s.record);
	const addExam = useProgress((s) => s.addExam);
	const bookmarks = useProgress((s) => s.bookmarks);
	const toggleBookmark = useProgress((s) => s.toggleBookmark);
	const [index, setIndex] = (0, import_react.useState)(0);
	const [picks, setPicks] = (0, import_react.useState)({});
	const [flags, setFlags] = (0, import_react.useState)({});
	const [phase, setPhase] = (0, import_react.useState)("run");
	const [left, setLeft] = (0, import_react.useState)(EXAM_SECONDS);
	const started = (0, import_react.useRef)(Date.now());
	const saved = (0, import_react.useRef)(false);
	const logged = (0, import_react.useRef)(/* @__PURE__ */ new Set());
	const q = questions[index];
	const revealed = !exam && picks[q.id] !== void 0;
	const note = explain(q);
	(0, import_react.useEffect)(() => {
		if (!exam || phase !== "run") return;
		const timer = window.setInterval(() => {
			setLeft((s) => s <= 1 ? 0 : s - 1);
		}, 1e3);
		return () => window.clearInterval(timer);
	}, [exam, phase]);
	(0, import_react.useEffect)(() => {
		if (exam && phase === "run" && left === 0) setPhase("result");
	}, [
		exam,
		left,
		phase
	]);
	(0, import_react.useEffect)(() => {
		if (phase !== "result" || !exam || saved.current) return;
		saved.current = true;
		let correct = 0;
		for (const item of questions) {
			const ok = picks[item.id] === item.answer;
			if (ok) correct += 1;
			record(item.id, ok);
		}
		const seconds = Math.min(EXAM_SECONDS, Math.round((Date.now() - started.current) / 1e3));
		addExam({
			at: Date.now(),
			score: correct * 2,
			correct,
			total: questions.length,
			passed: correct * 2 >= 85,
			seconds
		});
	}, [
		phase,
		exam,
		questions,
		picks,
		record,
		addExam
	]);
	(0, import_react.useEffect)(() => {
		function onKey(e) {
			if (phase !== "run") return;
			if (e.key === "1" || e.key === "2" || e.key === "3") choose(Number(e.key));
			else if (e.key === "ArrowRight") setIndex((i) => Math.min(questions.length - 1, i + 1));
			else if (e.key === "ArrowLeft") setIndex((i) => Math.max(0, i - 1));
			else if (e.key === "Enter" && exam) {
				const unanswered = questions.filter((item) => picks[item.id] === void 0).length;
				setPhase(unanswered ? "confirm" : "result");
			}
		}
		window.addEventListener("keydown", onKey);
		return () => window.removeEventListener("keydown", onKey);
	});
	function choose(choice) {
		if (!exam && picks[q.id] !== void 0) return;
		setPicks((prev) => ({
			...prev,
			[q.id]: choice
		}));
		if (!exam && !logged.current.has(q.id)) {
			logged.current.add(q.id);
			record(q.id, choice === q.answer);
		}
	}
	function submit() {
		const unanswered = questions.filter((item) => picks[item.id] === void 0).length;
		setPhase(unanswered ? "confirm" : "result");
	}
	if (phase === "result") return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Result, {
		questions,
		picks,
		exam,
		seconds: exam ? EXAM_SECONDS - left : Math.round((Date.now() - started.current) / 1e3),
		onRetake
	});
	const arch = ARCHES.find((a) => a.id === q.arch);
	const answered = Object.keys(picks).length;
	const mins = Math.floor(left / 60);
	const secs = left % 60;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "flex flex-col gap-4",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-end justify-between gap-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-xs font-medium text-primary",
					children: title
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "text-lg font-semibold",
					children: subtitle
				})] }), exam ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: cn("font-display text-2xl font-semibold tabular-nums", left < 60 ? "text-bad" : left < 300 ? "text-amber" : "text-ink"),
					"aria-live": "polite",
					children: [
						pad(mins),
						":",
						pad(secs)
					]
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "text-sm tabular-nums text-muted",
					children: [
						index + 1,
						" / ",
						questions.length
					]
				})]
			}),
			exam && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "grid grid-cols-10 gap-1.5",
				"aria-label": "題號",
				children: questions.map((item, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					onClick: () => setIndex(i),
					className: cn("relative h-9 rounded-md text-sm tabular-nums", i === index && "ring-2 ring-primary", picks[item.id] ? "bg-primary text-surface" : "bg-paper text-ink"),
					children: [i + 1, flags[item.id] && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "absolute right-0.5 top-0.5 size-1.5 rounded-full bg-amber" })]
				}, item.id))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
				className: "rounded-xl bg-surface p-4 shadow-sm ring-1 ring-line sm:p-6",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-start justify-between gap-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-xs text-muted",
							children: [
								"官方題號 ",
								q.id,
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "px-1.5 text-faint",
									children: "/"
								}),
								arch?.title,
								" · ",
								q.category
							]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex shrink-0 gap-1",
							children: [exam && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								"aria-pressed": !!flags[q.id],
								onClick: () => setFlags((prev) => {
									const next = { ...prev };
									if (next[q.id]) delete next[q.id];
									else next[q.id] = true;
									return next;
								}),
								className: cn("grid size-11 place-items-center rounded-lg", flags[q.id] ? "bg-amber-soft text-ink" : "text-muted hover:bg-paper"),
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Flag, {
									className: "size-4",
									"aria-hidden": "true"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "sr-only",
									children: "標記稍後再看"
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								"aria-pressed": !!bookmarks[q.id],
								onClick: () => toggleBookmark(q.id),
								className: cn("grid size-11 place-items-center rounded-lg", bookmarks[q.id] ? "bg-good-soft text-primary" : "text-muted hover:bg-paper"),
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Bookmark, {
									className: "size-4",
									"aria-hidden": "true"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "sr-only",
									children: "收藏這題"
								})]
							})]
						})]
					}),
					q.image && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
						src: q.image,
						alt: "題目標誌，作答前不提供文字說明",
						className: "mx-auto mt-3 max-h-52 w-auto rounded-lg bg-paper object-contain p-3"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "mt-4 text-lg font-semibold leading-relaxed",
						children: q.stem || "這個標誌代表什麼？"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "mt-4 grid gap-2",
						role: "group",
						"aria-label": "選項",
						children: q.options.map((option, i) => {
							const choice = i + 1;
							const picked = picks[q.id] === choice;
							const show = revealed;
							const correct = choice === q.answer;
							return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								disabled: revealed,
								onClick: () => choose(choice),
								className: cn("flex min-h-14 items-start gap-3 rounded-lg px-3 py-3 text-left ring-1 transition-colors", !show && picked && "bg-good-soft ring-primary", !show && !picked && "bg-surface ring-line hover:bg-paper", show && correct && "bg-good-soft ring-primary", show && picked && !correct && "bg-bad-soft ring-bad", show && !picked && !correct && "bg-surface ring-line opacity-70"),
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: cn("grid size-8 shrink-0 place-items-center rounded-full font-display text-sm font-semibold", show && correct ? "bg-primary text-surface" : show && picked && !correct ? "bg-bad text-surface" : "bg-paper text-ink"),
									children: choice
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "pt-1 text-sm leading-relaxed",
									children: option
								})]
							}, choice);
						})
					}),
					revealed && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-4 rounded-lg bg-paper px-4 py-3",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "text-xs font-semibold text-primary",
								children: [picks[q.id] === q.answer ? "答對" : "這題記下來", note.hard ? " · 易錯" : ""]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-1 text-sm font-medium leading-relaxed",
								children: note.lead
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-1 text-sm leading-relaxed text-muted",
								children: note.why
							}),
							note.remember && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-2 text-sm font-medium leading-relaxed text-ink",
								children: note.remember
							})
						]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-center justify-between gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					onClick: () => setIndex((i) => Math.max(0, i - 1)),
					disabled: index === 0,
					className: "inline-flex min-h-11 items-center gap-1 rounded-lg px-3 text-sm text-muted disabled:opacity-40",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronLeft, {
						className: "size-4",
						"aria-hidden": "true"
					}), "上一題"]
				}), exam ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					onClick: submit,
					className: "inline-flex min-h-11 items-center rounded-lg bg-ink px-4 text-sm font-medium text-surface",
					children: [
						"交卷 · 已答 ",
						answered,
						"/",
						questions.length
					]
				}) : index < questions.length - 1 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					onClick: () => setIndex((i) => i + 1),
					disabled: !revealed,
					className: "inline-flex min-h-11 items-center gap-1 rounded-lg bg-primary px-4 text-sm font-medium text-surface disabled:opacity-40",
					children: ["下一題", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronRight, {
						className: "size-4",
						"aria-hidden": "true"
					})]
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					onClick: () => setPhase("result"),
					disabled: !revealed,
					className: "inline-flex min-h-11 items-center rounded-lg bg-primary px-4 text-sm font-medium text-surface disabled:opacity-40",
					children: "看這輪結果"
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-center text-xs text-faint",
				children: "鍵盤 1、2、3 作答，左右方向鍵換題。"
			}),
			phase === "confirm" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "rounded-xl bg-amber-soft p-4 ring-1 ring-amber",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "text-sm font-medium",
					children: [
						"還有 ",
						questions.length - answered,
						" 題空白。空白依錯誤計分。"
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-3 flex gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: () => setPhase("result"),
						className: "inline-flex min-h-11 items-center rounded-lg bg-ink px-4 text-sm font-medium text-surface",
						children: "仍要交卷"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: () => setPhase("run"),
						className: "inline-flex min-h-11 items-center rounded-lg px-4 text-sm",
						children: "回去作答"
					})]
				})]
			})
		]
	});
}
function Result({ questions, picks, exam, seconds, onRetake }) {
	const correct = questions.filter((q) => picks[q.id] === q.answer).length;
	const score = correct * 2;
	const passed = exam ? score >= 85 : correct === questions.length;
	const misses = questions.filter((q) => picks[q.id] !== q.answer);
	const [open, setOpen] = (0, import_react.useState)(true);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "flex flex-col gap-4",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "rounded-xl bg-ink px-5 py-6 text-surface",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs tracking-wide text-surface/70",
						children: exam ? "模擬考結果" : "這一輪"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "mt-2 font-display text-6xl font-semibold tabular-nums leading-none",
						children: [exam ? score : correct, /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "ml-2 font-sans text-lg font-medium text-surface/70",
							children: exam ? "分" : ` / ${questions.length}`
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-3 text-sm text-surface/80",
						children: exam ? passed ? `及格。對 ${correct} 題，錯 ${questions.length - correct} 題。最多只能錯 7 題。` : `未及格。對 ${correct} 題、${score} 分，85 分才過。錯了 ${questions.length - correct} 題。` : `答對 ${correct} 題。錯的留在錯題本，下一輪會先出現。`
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "mt-1 text-xs tabular-nums text-surface/60",
						children: [
							"用時 ",
							Math.floor(seconds / 60),
							" 分 ",
							seconds % 60,
							" 秒"
						]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap gap-2",
				children: [exam ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					onClick: onRetake,
					className: "inline-flex min-h-11 items-center rounded-lg bg-primary px-4 text-sm font-medium text-surface",
					children: "再考一回"
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
					to: "/practice",
					search: {
						mode: "traps",
						n: 20,
						arch: "",
						cat: "",
						id: 0,
						seed: Date.now()
					},
					className: "inline-flex min-h-11 items-center rounded-lg bg-primary px-4 text-sm font-medium text-surface no-underline",
					children: "再練一輪易錯"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
					to: "/practice",
					search: {
						mode: "mistakes",
						n: 20,
						arch: "",
						cat: "",
						id: 0,
						seed: 0
					},
					className: "inline-flex min-h-11 items-center rounded-lg bg-surface px-4 text-sm font-medium text-ink no-underline ring-1 ring-line",
					children: "只複習錯題"
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
				type: "button",
				onClick: () => setOpen((v) => !v),
				className: "text-sm font-semibold",
				children: [
					open ? "收合" : "展開",
					"解析 · ",
					misses.length ? `${misses.length} 題需複習` : "全對"
				]
			}), open && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ol", {
				className: "mt-3 grid gap-3",
				children: (misses.length ? misses : questions).map((item) => {
					const note = explain(item);
					const pick = picks[item.id];
					const ok = pick === item.answer;
					return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
						className: "rounded-xl bg-surface p-4 ring-1 ring-line",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "text-xs text-muted",
								children: [
									"題號 ",
									item.id,
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "px-1.5",
										children: ok ? "答對" : "答錯"
									}),
									note.hard ? "易錯" : ""
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-1 text-sm font-medium leading-relaxed",
								children: item.stem || "標誌題"
							}),
							!ok && pick && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "mt-2 text-sm text-bad",
								children: ["你選了：", item.options[pick - 1]]
							}),
							!ok && !pick && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-2 text-sm text-bad",
								children: "這題空白。"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-2 text-sm leading-relaxed",
								children: note.lead
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-1 text-sm leading-relaxed text-muted",
								children: note.why
							}),
							note.remember && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-2 text-sm font-medium",
								children: note.remember
							})
						]
					}, item.id);
				})
			})] })
		]
	});
}
//#endregion
export { Session as t };
