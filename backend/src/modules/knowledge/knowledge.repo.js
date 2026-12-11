import { pool } from "../../db/prisma.js";

class KnowledgeRepo {
  async listDocsByUser(userId) {
    // Stage 3: Query knowledge_docs / doc_chunks from PostgreSQL (pgvector)
    return [];
  }

  async searchSimilarChunks(userId, queryEmbedding, limit = 5) {
    // Stage 3: SELECT chunk_text FROM doc_chunks WHERE user_id = $1 ORDER BY embedding <=> $2 LIMIT $3
    void pool;
    return [];
  }
}

export default new KnowledgeRepo();
