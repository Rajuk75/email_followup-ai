// Stage 3: Split long documents into overlapping chunks for pgvector
export function chunkText(text, chunkSizeWords = 450, overlapWords = 50) {
  if (!text) return [];
  const words = text.trim().split(/\s+/);
  if (words.length <= chunkSizeWords) return [words.join(" ")];

  const chunks = [];
  const step = Math.max(chunkSizeWords - overlapWords, 1);
  for (let i = 0; i < words.length; i += step) {
    const slice = words.slice(i, i + chunkSizeWords).join(" ");
    chunks.push(slice);
    if (i + chunkSizeWords >= words.length) break;
  }
  return chunks;
}
