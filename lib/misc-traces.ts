import type { WindowInput, WindowScenario, WindowStep } from "./sliding-window-traces";

// Display traces use base 10 without a modulus so a window's hash reads as its digits.
// Every example value is a single digit, which keeps that hash collision-free.
const BASE = 10;

function traceSmallestUnique(values: number[]): WindowStep[] {
  const n = values.length, steps: WindowStep[] = [];
  let lo = 1, hi = n, left = 0, right = -1;
  let best: [number, number] | null = [0, n - 1];
  let counts = new Map<number, number>(), countsLabel = "Hash counts · hash: count";
  const snapshot = (title: string, explanation: string, action: string, stats: [string, string][], done = false) => {
    steps.push({ left, right, title, explanation, action, stats: [["lo", String(lo)], ["hi", String(hi)], ...stats],
      entries: [...counts].map(([hash, count]) => `${hash}: ${count}`), entriesLabel: countsLabel,
      result: hi, best: best ? [...best] : null, done });
  };

  snapshot("Search the length range", `A unique window of length L can be extended into a unique window of length L + 1, so the answer is the first length that works. The whole array is always unique, so search lengths ${lo} through ${hi}.`, `lo = 1; hi = ${n}`, []);

  while (lo < hi) {
    const mid = Math.floor((lo + hi) / 2), top = BASE ** (mid - 1);
    counts = new Map(); countsLabel = `Hash counts for length ${mid} · hash: count`;
    let hash = 0;
    left = 0; right = -1;
    snapshot(`Try length ${mid}`, `mid = ⌊(${lo} + ${hi}) / 2⌋ = ${mid}. Hash every window of ${mid} element${mid === 1 ? "" : "s"} and count how often each hash appears. The outgoing value is weighted by ${BASE}^${mid - 1} = ${top}.`, `check(length = ${mid})`, [["Length tried", String(mid)]]);
    for (let r = 0; r < n; r++) {
      const previous = hash, outgoing = r >= mid ? values[r - mid] : null;
      if (outgoing !== null) hash -= outgoing * top;
      hash = hash * BASE + values[r];
      if (r < mid - 1) continue;
      left = r - mid + 1; right = r;
      counts.set(hash, (counts.get(hash) ?? 0) + 1);
      const window = `[${values.slice(left, right + 1).join(", ")}]`;
      const explanation = outgoing === null
        ? `Build the first window ${window} by shifting in one value at a time: hash = ${hash}.`
        : `Roll instead of rebuilding: (${previous} − ${outgoing}·${top}) · ${BASE} + ${values[r]} = ${hash}. That is the hash of ${window}.`;
      snapshot(outgoing === null ? "Hash the first window" : "Roll the hash one step", `${explanation} It has now been seen ${counts.get(hash)} time${counts.get(hash) === 1 ? "" : "s"}.`, `count[${hash}] = ${counts.get(hash)}`, [["Length tried", String(mid)], ["Hash", String(hash)]]);
    }
    let firstUnique = -1, scanHash = 0;
    for (let r = 0; r < n; r++) {
      if (r >= mid) scanHash -= values[r - mid] * top;
      scanHash = scanHash * BASE + values[r];
      if (r >= mid - 1 && counts.get(scanHash) === 1) { firstUnique = r - mid + 1; break; }
    }
    if (firstUnique >= 0) {
      hi = mid; best = [firstUnique, firstUnique + mid - 1]; left = best[0]; right = best[1];
      snapshot(`Length ${mid} works`, `[${values.slice(left, right + 1).join(", ")}] has a count of one, so it appears nowhere else. Every longer length also works; keep ${mid} as the best and search shorter lengths.`, `hi = ${mid}`, [["Length tried", String(mid)]]);
    } else {
      lo = mid + 1; left = 0; right = -1;
      snapshot(`Length ${mid} fails`, `Every hash appears at least twice, so every window of length ${mid} repeats. No shorter length can work either; search longer lengths.`, `lo = ${mid + 1}`, [["Length tried", String(mid)]]);
    }
  }
  counts = new Map(); countsLabel = "Hash counts";
  if (best) { left = best[0]; right = best[1]; }
  snapshot("Return the answer", `lo and hi meet at ${lo}: the shortest length with a window that appears exactly once. Green brackets mark one such window.`, `return ${lo}`, [], true);
  return steps;
}

// The cells are t; the pattern is s. Brackets mark the part of t a step is about.
function traceOneReplacement(values: (string | number)[], pattern: string): WindowStep[] {
  const t = values.map(String), s = [...pattern], m = s.length, n = t.length, steps: WindowStep[] = [];
  const pre: number[] = Array(m + 1).fill(n + 1), suf: number[] = Array(m + 1).fill(-1);
  pre[0] = 0; suf[m] = n;
  let left = 0, right = -1, result = false, best: [number, number] | null = null;
  let entries: string[] = [], entriesLabel = "Greedy prefixes · pre[i] = t-characters used";
  const show = (value: number, fail: number, failText: string) => value === fail ? failText : String(value);
  const snapshot = (title: string, explanation: string, action: string, stats: [string, string][], done = false) => {
    steps.push({ left, right, title, explanation, action, stats, entries: [...entries], entriesLabel, result, best: best ? [...best] : null, done });
  };

  snapshot("Split s around one position", `Whichever character s[k] you replace can become any letter, so it matches any one index of t. Everything before k must match t from the left, everything after k from the right, with a free index between them. First record the best prefix and suffix for every k.`, `m = ${m}; n = ${n}`, []);

  entries = ["pre[0] = 0"];
  let j = 0;
  for (let i = 0; i < m; i++) {
    while (j < n && t[j] !== s[i]) j++;
    if (j === n) {
      left = 0; right = n - 1;
      for (let rest = i + 1; rest <= m; rest++) entries.push(`pre[${rest}] = ✗`);
      snapshot("A prefix runs out of t", `No '${s[i]}' is left in t, so "${s.slice(0, i + 1).join("")}" is not a subsequence. Every longer prefix fails too; mark them n + 1 = ${n + 1} so they can never fit.`, `pre[${i + 1}..${m}] = ${n + 1}`, [["i", String(i)]]);
      break;
    }
    j++; pre[i + 1] = j; left = 0; right = j - 1;
    entries.push(`pre[${i + 1}] = ${j}`);
    snapshot("Extend the greedy prefix", `s[${i}] = '${s[i]}' takes the first free match, t[${j - 1}]. Matching as early as possible leaves the most of t for the suffix. "${s.slice(0, i + 1).join("")}" uses the first ${j} character${j === 1 ? "" : "s"} of t.`, `pre[${i + 1}] = ${j}`, [["i", String(i)]]);
  }

  entriesLabel = "Greedy suffixes · suf[i] = latest start in t";
  entries = [`suf[${m}] = ${n}`];
  j = n - 1;
  for (let i = m - 1; i >= 0; i--) {
    while (j >= 0 && t[j] !== s[i]) j--;
    if (j < 0) {
      left = 0; right = n - 1;
      for (let rest = i; rest >= 0; rest--) entries.push(`suf[${rest}] = ✗`);
      snapshot("A suffix runs out of t", `No '${s[i]}' is left to the left, so "${s.slice(i).join("")}" cannot fit in t. Every longer suffix fails too; mark them −1.`, `suf[0..${i}] = -1`, [["i", String(i)]]);
      break;
    }
    suf[i] = j; left = j; right = n - 1;
    entries.push(`suf[${i}] = ${j}`);
    snapshot("Extend the greedy suffix", `Scanning from the back, s[${i}] = '${s[i]}' takes the last free match, t[${j}]. "${s.slice(i).join("")}" can start as late as index ${j}.`, `suf[${i}] = ${j}`, [["i", String(i)]]);
    j--;
  }

  entriesLabel = "pre[k] · suf[k + 1]";
  entries = s.map((_, k) => `k = ${k}: ${show(pre[k], n + 1, "✗")} · ${show(suf[k + 1], -1, "✗")}`);
  for (let k = 0; k < m; k++) {
    const from = pre[k], to = suf[k + 1] - 1, stats: [string, string][] = [["k", String(k)], ["pre[k]", show(pre[k], n + 1, "✗")], ["suf[k + 1]", show(suf[k + 1], -1, "✗")]];
    const fits = pre[k] < suf[k + 1];
    if (fits) {
      result = true; best = [from, to]; left = from; right = to;
      const before = k === 0 ? "Nothing comes before s[0]" : `The prefix "${s.slice(0, k).join("")}" fits in t[0..${from - 1}]`;
      const after = k === m - 1 ? "nothing comes after it" : `the suffix "${s.slice(k + 1).join("")}" fits from index ${suf[k + 1]}`;
      const landing = s[k] === t[from] ? `s[${k}] = '${s[k]}' already matches t[${from}]` : `s[${k}] = '${s[k]}' can become '${t[from]}' and land on t[${from}]`;
      snapshot(`Replace s[${k}]`, `${before}, and ${after}. ${from === to ? `Index ${from} is free` : `Indices ${from} through ${to} are free`}, so ${landing}.`, `pre[${k}] < suf[${k + 1}] → return true`, stats, true);
      return steps;
    }
    left = 0; right = -1;
    const reason = pre[k] > n ? `the prefix "${s.slice(0, k).join("")}" does not fit in t` : suf[k + 1] < 0 ? `the suffix "${s.slice(k + 1).join("")}" does not fit in t` : `the prefix needs ${pre[k]} characters but the suffix must start by index ${suf[k + 1]}, leaving no index for s[${k}]`;
    snapshot(`Try replacing s[${k}]`, `No room here: ${reason}.`, `pre[${k}] ≥ suf[${k + 1}]`, stats);
  }
  left = 0; right = -1;
  snapshot("Return the answer", "No split point leaves a free index between the prefix and the suffix, so one replacement is not enough.", "return false", [], true);
  return steps;
}

export function miscInputs(slug: string): WindowInput[] {
  const examples: Record<string, { label: string; values: (string | number)[]; pattern?: string }[]> = {
    "smallest-unique-subarray": [
      { label: "Worked example", values: [1, 1, 2, 2, 1] },
      { label: "Periodic input", values: [1, 2, 1, 2, 1, 2] },
      { label: "All values equal", values: [3, 3, 3] },
    ],
    "subsequence-after-one-replacement": [
      { label: "Example 1 · cat in chat", values: [..."chat"], pattern: "cat" },
      { label: "Example 2 · plane in apple", values: [..."apple"], pattern: "plane" },
      { label: "Replace the last letter", values: [..."abcab"], pattern: "abz" },
    ],
  };
  return examples[slug].map((example, index) => ({ id: `example-${index}`, label: example.label, values: example.values, ...(example.pattern ? { pattern: example.pattern } : {}) }));
}

export function miscScenarios(slug: string): WindowScenario[] {
  const tracers: Record<string, (input: WindowInput) => WindowStep[]> = {
    "smallest-unique-subarray": (input) => traceSmallestUnique(input.values as number[]),
    "subsequence-after-one-replacement": (input) => traceOneReplacement(input.values, input.pattern ?? ""),
  };
  return miscInputs(slug).map((input) => ({ ...input, steps: tracers[slug](input) }));
}
