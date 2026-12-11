import type { Difficulty } from "./data";

export const miscCategories = ["Rolling hash", "Prefix suffix decomposition"] as const;
export type MiscCategory = typeof miscCategories[number];
export type MiscAlgorithm = {
  slug: string; title: string; shortTitle: string; category: MiscCategory;
  difficulty: Difficulty; description: string; time: string; space: string;
};

// Metadata only: lesson text, code, and trace generation stay on the server.
export const miscAlgorithms: MiscAlgorithm[] = [
  { slug: "smallest-unique-subarray", title: "Smallest Unique Subarray", shortTitle: "Smallest unique subarray", category: "Rolling hash", difficulty: "Hard", description: "Binary search the length; hash every window of that length in O(1) per slide and look for a count of one.", time: "O(n log n)", space: "O(n)" },
  { slug: "subsequence-after-one-replacement", title: "Subsequence After One Replacement", shortTitle: "Subsequence after one replacement", category: "Prefix suffix decomposition", difficulty: "Medium", description: "Match the prefix greedily from the left and the suffix from the right; one replaced letter fits wherever a free index of t sits between them.", time: "O(m + n)", space: "O(m)" },
];
