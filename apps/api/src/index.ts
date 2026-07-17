import { serve } from "@hono/node-server";
import { createApp } from "./app.js";

const port = Number(process.env.PORT ?? 8787);
const app = createApp();

console.log(`@uds/api listening on http://127.0.0.1:${port}`);

serve({
  fetch: app.fetch,
  port,
});
