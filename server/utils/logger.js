export const logError = (category, error, context = {}) => {
  console.error(
    JSON.stringify({
      level: "error",
      category,
      message: error?.message || String(error),
      stack: error?.stack,
      context,
      timestamp: new Date().toISOString(),
    })
  );
};
