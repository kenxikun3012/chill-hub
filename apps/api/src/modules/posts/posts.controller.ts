import { Body, Controller, Delete, Get, HttpCode, Param, Patch, Post, Put, Query } from "@nestjs/common";
import { ApiTags } from "@nestjs/swagger";
import {
  idSchema,
  postCreateSchema,
  postHiddenSchema,
  postUpdateSchema,
  postsListQuerySchema,
  type PostCreateInput,
  type PostUpdateInput,
  type PostsListQuery,
} from "@chill-hub/shared";
import type { Actor } from "../../common/auth/actor";
import { CurrentActor, Roles } from "../../common/auth/decorators";
import { PostsService } from "./posts.service";

/** Guides and news. Students waiting for approval and suspended users can read but not write (ACC-06, MOD-06). */
@ApiTags("Knowledge")
@Controller("posts")
export class PostsController {
  constructor(private readonly posts: PostsService) {}

  /** Search, filter by game, newest or most upvoted first (KNO-05). */
  @Get()
  list(@Query({ schema: postsListQuerySchema }) q: PostsListQuery, @CurrentActor() actor: Actor) {
    return this.posts.list(q, actor);
  }

  @Get(":id")
  get(@Param("id", { schema: idSchema }) id: string, @CurrentActor() actor: Actor) {
    return this.posts.get(id, actor);
  }

  /** Anyone approved can write a guide; news needs an admin, organizer or moderator (KNO-01, KNO-04). */
  @Post()
  create(@Body({ schema: postCreateSchema }) body: PostCreateInput, @CurrentActor() actor: Actor) {
    return this.posts.create(body, actor);
  }

  @Patch(":id")
  update(@Param("id", { schema: idSchema }) id: string, @Body({ schema: postUpdateSchema }) body: PostUpdateInput, @CurrentActor() actor: Actor) {
    return this.posts.update(id, body, actor);
  }

  @Delete(":id")
  @HttpCode(204)
  remove(@Param("id", { schema: idSchema }) id: string, @CurrentActor() actor: Actor) {
    return this.posts.remove(id, actor);
  }

  @Roles("moderator", "admin")
  @Patch(":id/hidden")
  setHidden(@Param("id", { schema: idSchema }) id: string, @Body({ schema: postHiddenSchema }) body: { hidden: boolean }, @CurrentActor() actor: Actor) {
    return this.posts.setHidden(id, body.hidden, actor);
  }

  @Put(":id/vote")
  vote(@Param("id", { schema: idSchema }) id: string, @CurrentActor() actor: Actor) {
    return this.posts.setVote(id, true, actor);
  }

  @Delete(":id/vote")
  unvote(@Param("id", { schema: idSchema }) id: string, @CurrentActor() actor: Actor) {
    return this.posts.setVote(id, false, actor);
  }
}
