import type { Instrumentation } from "next";

export const onRequestError: Instrumentation.onRequestError = async (err, request, context) => {
  const { sendTelegramAlert } = await import("./lib/alerts");
  const message = err instanceof Error ? `${err.name}: ${err.message}` : String(err);
  await sendTelegramAlert(
    `${request.method} ${request.path}`,
    `${message}\nRoute: ${context.routePath} (${context.routeType})`,
  );
};
