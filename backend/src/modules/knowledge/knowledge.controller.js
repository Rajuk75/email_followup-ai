import knowledgeService from "./knowledge.service.js";
import logger from "../../utils/logger.js";
import {
  setBadRequest,
  setCreateSuccess,
  setServerError,
  setSuccess,
} from "../../utils/responseHelper.js";

class KnowledgeController {
  async uploadDoc(req, res) {
    try {
      const { title, content } = req.body;
      if (!title || !content) {
        return setBadRequest(res, { message: "title and content are required" });
      }

      const data = await knowledgeService.ingestDocument(req.user.id, {
        title,
        content,
      });
      return setCreateSuccess(res, {
        message: "Document indexed successfully",
        data,
      });
    } catch (err) {
      logger.error(`knowledge.controller.js >>>> uploadDoc error: ${err.message}`);
      return setServerError(res, { message: err.message });
    }
  }

  async listDocs(req, res) {
    try {
      const docs = await knowledgeService.listDocuments(req.user.id);
      return setSuccess(res, {
        message: "Documents fetched successfully",
        docs,
      });
    } catch (err) {
      logger.error(`knowledge.controller.js >>>> listDocs error: ${err.message}`);
      return setServerError(res, { message: err.message });
    }
  }
}

export default new KnowledgeController();
