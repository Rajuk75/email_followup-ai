import logger from "../utils/logger.js";

export function prismaWrapper(basePrisma) {
  return basePrisma.$extends({
    query: {
      $allModels: {
        async $allOperations({ model, operation, args, query }) {
          const start = Date.now();
          try {
            const result = await query(args);
            const durationMs = Date.now() - start;
            logger.debug(
              `prismaWrapper.js >>>> ${model}.${operation} (${durationMs}ms) | args: ${JSON.stringify(args)}`
            );
            return result;
          } catch (err) {
            const durationMs = Date.now() - start;
            logger.error(
              `prismaWrapper.js >>>> ${model}.${operation} FAILED (${durationMs}ms): ${err.message}`
            );
            throw err;
          }
        },
      },
    },
  });
}

export default prismaWrapper;
