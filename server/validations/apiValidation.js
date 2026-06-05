import { z } from "zod";

const objectId = z
  .string()
  .trim()
  .regex(/^[0-9a-fA-F]{24}$/, "Invalid id format");

const prompt = z
  .string()
  .trim()
  .min(1, "Prompt is required")
  .max(4000, "Prompt must be 4000 characters or less");

export const registerSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Name must be at least 2 characters")
    .max(80, "Name must be 80 characters or less"),
  email: z.string().trim().email("Valid email is required"),
  password: z
    .string()
    .min(6, "Password must be at least 6 characters")
    .max(128, "Password must be 128 characters or less"),
});

export const loginSchema = z.object({
  email: z.string().trim().email("Valid email is required"),
  password: z.string().min(1, "Password is required"),
});

export const deleteChatSchema = z.object({
  chatId: objectId,
});

export const textMessageSchema = z.object({
  chatId: objectId,
  prompt,
});

export const imageMessageSchema = z.object({
  chatId: objectId,
  prompt,
  isPublished: z.boolean().optional().default(false),
});

export const purchasePlanSchema = z.object({
  planId: z.enum(["basic", "pro", "premium"], {
    message: "Invalid plan id",
  }),
});
