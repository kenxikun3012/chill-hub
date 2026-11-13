import { z } from "zod";
import { idSchema, paginationQuerySchema } from "./common.js";

/** Knowledge sharing (KNO-01 to KNO-06). Questions join in the Q&A increment. */
export const POST_KINDS = ["guide", "news"] as const;
export const postKindSchema = z.enum(POST_KINDS);
export type PostKind = z.infer<typeof postKindSchema>;

const postFields = {
  title: z.string().trim().min(3, "Give it a title of at least 3 characters").max(120),
  /** Markdown. */
  body: z.string().trim().min(1, "Write something first").max(20_000),
  gameId: idSchema.nullable().optional(),
};

export const postCreateSchema = z.strictObject({ kind: postKindSchema, ...postFields });
export const postUpdateSchema = z.strictObject(postFields).partial();
export const postHiddenSchema = z.strictObject({ hidden: z.boolean() });

export const postsListQuerySchema = paginationQuerySchema.extend({
  kind: postKindSchema.default("guide"),
  gameId: idSchema.optional(),
  /** Keyword search in the title and text (KNO-05). */
  q: z.string().trim().max(100).optional(),
  sort: z.enum(["new", "top"]).default("new"),
});

export type PostCreateInput = z.infer<typeof postCreateSchema>;
export type PostUpdateInput = z.infer<typeof postUpdateSchema>;
export type PostsListQuery = z.infer<typeof postsListQuerySchema>;
