import type { MiscCategory } from "./misc-catalog";

export type MiscNotes = {
  challenge: string; condition: string; example: string; approach: string;
  pattern: [string, string][]; complexity: string; pitfalls: string;
  walkthrough: string; units: string;
};

export type ConceptPrimer = {
  title: string; summary: string;
  ideas: [string, string][];
  example: { label: string; lines: string[] };
};

// A short concept explainer shown above every lesson in a category.
export const miscPrimers: Record<MiscCategory, ConceptPrimer> = {
  "Rolling hash": {
    title: "Rolling hash, the idea",
    summary: "Comparing two windows element by element costs O(length). A rolling hash turns each window into one number, and updates that number in O(1) when the window slides by one position.",
    ideas: [
      ["Read the window as a number", "Treat the window as digits in base B: hash(a₀ … a_last) = a₀·B^(L−1) + a₁·B^(L−2) + … + a_last, taken mod a large prime M."],
      ["Slide in O(1)", "Remove the outgoing value’s contribution a₀·B^(L−1), multiply by B to shift every digit left, then add the incoming value."],
      ["Equal windows, equal hashes", "Identical windows always hash to the same value, so a hash map of hash → count groups identical windows without comparing them."],
      ["Guard against collisions", "Different windows can share a hash. Use a base larger than every value, pick it at random, and combine two moduli so a false match is vanishingly unlikely."],
    ],
    example: {
      label: "With base 10 and single-digit values, the hash is the window read as a decimal number",
      lines: [
        "nums = [1, 2, 1, 2],  L = 3,  B^(L−1) = 100",
        "hash([1, 2, 1]) = 1·100 + 2·10 + 1      = 121",
        "slide: (121 − 1·100) · 10 + 2           = 212",
        "hash([2, 1, 2])                         = 212  ✓",
      ],
    },
  },
  "Prefix suffix decomposition": {
    title: "Prefix suffix decomposition, the idea",
    summary: "When an answer is “everything matches except at one position k”, split the input at k. Precompute one fact about every prefix and one about every suffix, then test each split point in O(1) by joining the two halves.",
    ideas: [
      ["Fix the special position", "Exactly one position k is allowed to break the rule: the element you replace, delete, or skip. Everything left of k and right of k must follow the rule unchanged."],
      ["Sweep left to right for prefixes", "pre[i] stores the best state after handling the first i elements, built from pre[i − 1] in one step."],
      ["Sweep right to left for suffixes", "suf[i] stores the best state for the elements from i to the end, built from suf[i + 1] in one step."],
      ["Join at every split", "For each k, combine pre[k] and suf[k + 1] with whatever position k itself contributes. Two O(n) sweeps plus one O(n) check replace an O(n²) try-every-k loop."],
    ],
    example: {
      label: "s = \"cat\", t = \"chat\": pre[k] = t-characters the greedy match of s[0:k] uses, suf[k] = where s[k:] can start latest",
      lines: [
        "pre = [0, 1, 3, 4]      # \"\", \"c\", \"ca\", \"cat\"",
        "suf = [0, 2, 3, 4]      # \"cat\", \"at\", \"t\", \"\"",
        "k = 0: pre[0] = 0 < suf[1] = 2   → s[0] may land on t[0..1]  ✓",
        "k = 1: pre[1] = 1 < suf[2] = 3   → s[1] may land on t[1..2]  ✓",
      ],
    },
  },
};

export const miscNotes: Record<string, MiscNotes> = {
  "smallest-unique-subarray": {
    challenge: "Return the minimum length of a subarray that is not identical to any other subarray of nums. Two subarrays are identical when they have the same length and the same element at every position.",
    condition: "1 ≤ nums.length ≤ 10⁵ and 1 ≤ nums[i] ≤ 10⁵. Occurrences may overlap. Indices are zero-based.",
    example: "[3, 3, 3] → 3; [2, 1, 2, 3, 3] → 1, from [1]; [1, 1, 2, 2, 1] → 2, from [1, 1].",
    approach: "Uniqueness is monotone in length: extend a unique window by one element and any copy of the longer window would contain a copy of the shorter one. So binary search the length, and for each candidate count every window with a double rolling hash.",
    pattern: [
      ["Prove the answer is monotone", "If some window of length L appears once, extending it by one neighbour still appears once. The whole array (L = n) is always unique."],
      ["Binary search the length", "lo = 1, hi = n. If a unique window of length mid exists, keep mid as hi; otherwise move lo past it."],
      ["Roll a hash across each length", "Drop the outgoing value times B^(mid−1), multiply by B, add the incoming value. Count each window’s hash pair."],
      ["Look for a count of one", "Any hash seen exactly once is a unique window, so this length works."],
    ],
    complexity: "Each length check is one O(n) pass with a hash map of up to n − mid + 1 keys. Binary search makes O(log n) checks.",
    pitfalls: "A single 32-bit-sized modulus collides often across 10⁵ windows, and a collision can hide a unique window and inflate the answer; combine two moduli and random bases. Keep the subtraction non-negative in C++, and pack both hashes into one 64-bit key. Try all-equal values, an answer of 1, and periodic input such as [1, 2, 1, 2, 1, 2].",
    walkthrough: "Binary search the length, roll the hash, and watch the counts.",
    units: "n = input length. Hash-map operations are expected O(1).",
  },
  "subsequence-after-one-replacement": {
    challenge: "You may change at most one character of s to any lowercase letter. Return true if s can then be a subsequence of t. LeetCode 3983, the daily problem on 11 December 2026.",
    condition: "1 ≤ s.length, t.length ≤ 10⁵, and both strings hold lowercase English letters. A subsequence keeps the order of t but may skip characters. Indices are zero-based.",
    example: "s = \"cat\", t = \"chat\" → true: change 'a' to 'h' and \"cht\" is a subsequence of \"chat\". s = \"plane\", t = \"apple\" → false.",
    approach: "Call the replaced position k. Then s[0:k] must be a subsequence of some prefix of t, s[k+1:] a subsequence of some later suffix, and at least one index of t must sit between them for the new letter. Greedy matching from the left gives the shortest prefix for every k, and from the right the latest suffix, so one comparison per k decides it.",
    pattern: [
      ["Name the one exception", "The replaced character s[k] can become any letter, so it matches any single index of t. Every other character must match exactly, in order."],
      ["Greedy prefixes from the left", "pre[i] = how many characters of t the leftmost greedy match of s[0:i] uses. Using the earliest match leaves the most room on the right. Mark it n + 1 once matching fails."],
      ["Greedy suffixes from the right", "suf[i] = the latest index of t where s[i:] can start, found by matching from the back. suf[m] = n, and −1 marks a suffix that cannot fit."],
      ["Join at every k", "The replaced letter needs one free index p with pre[k] ≤ p < suf[k + 1]. So answer true as soon as pre[k] < suf[k + 1] for some k."],
    ],
    complexity: "Each sweep moves one pointer across t once, and the join checks m split points, so the work is O(m + n). The two arrays hold m + 1 integers each.",
    pitfalls: "Zero replacements is allowed, but it needs no special case: if s is already a subsequence, every split k has a free index for s[k]. Watch the sentinels: a prefix that fails must compare as too long and a suffix that fails as too early. An s longer than t is always false. Try a replacement at the first and the last position, such as s = \"xbc\", t = \"abc\".",
    walkthrough: "Build the greedy prefixes, then the greedy suffixes, then look for a gap between them. The pattern is s and the cells are t.",
    units: "m = s.length, n = t.length.",
  },
};
