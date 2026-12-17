/**
 * Explanations shown after answering: built-in examples, overridden by ones the admin has
 * written (loaded once from the server).
 */
import { create } from "zustand";
import { SEED_EXPLANATIONS, type Explanation } from "@/data/explanations";
import { getExplanations, saveExplanation as saveFn } from "@/lib/account";

type State = { custom: Record<number, Explanation>; loaded: boolean };

export const useExplanations = create<State>(() => ({ custom: {}, loaded: false }));

let loading: Promise<void> | null = null;

export function loadExplanations() {
  loading ??= getExplanations()
    .then((rows) => {
      const custom: Record<number, Explanation> = {};
      for (const r of rows) if (r.zh || r.en) custom[r.id] = { "zh-TW": r.zh, en: r.en };
      useExplanations.setState({ custom, loaded: true });
    })
    .catch(() => useExplanations.setState({ loaded: true }));
  return loading;
}

export function useExplanation(id: number): Explanation | undefined {
  return useExplanations((s) => s.custom[id]) ?? SEED_EXPLANATIONS[id];
}

export async function saveExplanation(id: number, text: Explanation) {
  await saveFn({ data: { id, zh: text["zh-TW"], en: text.en } });
  useExplanations.setState((s) => ({ custom: { ...s.custom, [id]: text } }));
}
