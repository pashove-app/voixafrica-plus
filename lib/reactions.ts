export const REACTION_TYPES = [
  { key: "like", label: "J'aime", emoji: "❤️" },
  { key: "inspiring", label: "Inspirant", emoji: "✨" },
  { key: "useful", label: "Utile", emoji: "💡" },
  { key: "strong", label: "Fort", emoji: "🔥" },
] as const;

export type ReactionKey = (typeof REACTION_TYPES)[number]["key"];

export type ReactionCounts = Record<ReactionKey, number>;

export function isReactionKey(value: unknown): value is ReactionKey {
  return REACTION_TYPES.some((reaction) => reaction.key === value);
}
