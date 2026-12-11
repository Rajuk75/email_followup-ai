import { chunkText } from "../../ai/rag/textChunker.js";
import embeddingClient from "../../ai/llm/embeddingClient.js";
import knowledgeRepo from "./knowledge.repo.js";

class KnowledgeService {
  async ingestDocument(userId, { title, content }) {
    const chunks = chunkText(content);
    // Stage 3: Embed each chunk and store in pgvector via knowledgeRepo
    return { title, chunkCount: chunks.length, chunks, embeddingClientReady: Boolean(embeddingClient) };
  }

  async listDocuments(userId) {
    return knowledgeRepo.listDocsByUser(userId);
  }
}

export default new KnowledgeService();
