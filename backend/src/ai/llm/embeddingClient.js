// Stage 3: Embedding Generator (Text -> Vector Array)
class EmbeddingClient {
  async embedText(text) {
    throw new Error("Embedding provider not configured yet");
  }
}

export default new EmbeddingClient();
