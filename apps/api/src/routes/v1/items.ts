import { Hono } from "hono";
import { z } from "zod";
import { AppError, Errors } from "@uds/validation";
import type { RequestIdVariables } from "../../middleware/request-id.js";
import { createItem, listItems } from "../../store/items.js";

const createItemBody = z.object({
  name: z.string().trim().min(1).max(120),
});

export const itemsRoutes = new Hono<{ Variables: RequestIdVariables }>();

itemsRoutes.get("/", (c) => {
  return c.json({ data: listItems() });
});

itemsRoutes.post("/", async (c) => {
  let json: unknown;
  try {
    json = await c.req.json();
  } catch {
    throw Errors.validation("Invalid JSON body");
  }

  const parsed = createItemBody.safeParse(json);
  if (!parsed.success) {
    throw new AppError(
      "VALIDATION_ERROR",
      "Invalid body",
      400,
      parsed.error.flatten(),
    );
  }

  const item = createItem(parsed.data.name);
  return c.json({ data: item }, 201);
});
