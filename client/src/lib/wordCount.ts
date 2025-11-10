export const MIN_WORDS = 36;
export const MAX_WORDS = 45;

export const countWords = (text: string): number => {
  return text.trim().split(/\s+/).filter(word => word.length > 0).length;
};

export const isWordCountValid = (text: string): boolean => {
  const count = countWords(text);
  return count >= MIN_WORDS && count <= MAX_WORDS;
};
