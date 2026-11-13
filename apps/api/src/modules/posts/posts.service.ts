import { BadRequestException, ForbiddenException, Injectable, NotFoundException } from "@nestjs/common";
import type { PostCreateInput, PostUpdateInput, PostsListQuery } from "@chill-hub/shared";
import { hasRole, isStaff, type Actor } from "../../common/auth/actor";
import { cursorArgs, toPage } from "../../common/http/pagination";
import type { Prisma } from "../../generated/prisma/client";
import { PrismaService } from "../../prisma/prisma.service";

const EXCERPT = 200;

/** What every query loads: the author's display name, the game, and whether the viewer has upvoted. */
const include = (actor: Actor) =>
  ({
    author: { select: { profile: { select: { displayName: true } } } },
    game: { select: { id: true, name: true } },
    votes: { where: { userId: actor.id }, select: { userId: true }, take: 1 },
  }) satisfies Prisma.PostInclude;

type PostRow = Prisma.PostGetPayload<{ include: ReturnType<typeof include> }>;

/** Knowledge sharing: guides and news (KNO-01, KNO-03 to KNO-06). */
@Injectable()
export class PostsService {
  constructor(private readonly prisma: PrismaService) {}

  /** A hidden post is only seen by its author and by staff (KNO-06). */
  private visibleTo(actor: Actor): Prisma.PostWhereInput {
    return isStaff(actor) ? {} : { OR: [{ hiddenAt: null }, { authorId: actor.id }] };
  }

  private present(post: PostRow, actor: Actor, full: boolean) {
    const mine = post.authorId === actor.id;
    return {
      id: post.id,
      kind: post.kind,
      title: post.title,
      // Lists carry a short plain start of the text; the page itself gets all of it.
      ...(full ? { body: post.body } : { excerpt: post.body.replace(/[#*_`>[\]]/g, "").replace(/\s+/g, " ").trim().slice(0, EXCERPT) }),
      game: post.game,
      author: { userId: post.authorId, displayName: post.author.profile?.displayName ?? null },
      voteCount: post.voteCount,
      hidden: !!post.hiddenAt,
      createdAt: post.createdAt,
      updatedAt: post.updatedAt,
      viewer: {
        voted: post.votes.length > 0,
        canEdit: mine,
        canDelete: mine || isStaff(actor),
        canHide: isStaff(actor),
      },
    };
  }

  async list(q: PostsListQuery, actor: Actor) {
    const rows = await this.prisma.post.findMany({
      where: {
        kind: q.kind,
        ...(q.gameId ? { gameId: q.gameId } : {}),
        AND: [
          this.visibleTo(actor),
          q.q ? { OR: [{ title: { contains: q.q, mode: "insensitive" } }, { body: { contains: q.q, mode: "insensitive" } }] } : {},
        ],
      },
      include: include(actor),
      orderBy: q.sort === "top" ? [{ voteCount: "desc" }, { createdAt: "desc" }, { id: "desc" }] : [{ createdAt: "desc" }, { id: "desc" }],
      ...cursorArgs(q),
    });
    return toPage(rows, q.limit, (row) => this.present(row, actor, false));
  }

  private async find(id: string, actor: Actor) {
    const post = await this.prisma.post.findFirst({ where: { id, ...this.visibleTo(actor) }, include: include(actor) });
    if (!post) throw new NotFoundException("Post not found");
    return post;
  }

  async get(id: string, actor: Actor) {
    return this.present(await this.find(id, actor), actor, true);
  }

  private async checkGame(gameId: string | null | undefined) {
    if (gameId && !(await this.prisma.game.findFirst({ where: { id: gameId, isActive: true }, select: { id: true } }))) {
      throw new BadRequestException("Game not found");
    }
  }

  async create(body: PostCreateInput, actor: Actor) {
    // KNO-04: news comes from the club, not from every player.
    if (body.kind === "news" && !hasRole(actor, "admin", "organizer", "moderator")) {
      throw new ForbiddenException("Only admins, organizers and moderators can publish news");
    }
    await this.checkGame(body.gameId);
    const post = await this.prisma.post.create({
      data: { kind: body.kind, title: body.title, body: body.body, gameId: body.gameId ?? null, authorId: actor.id },
      include: include(actor),
    });
    return this.present(post, actor, true);
  }

  async update(id: string, body: PostUpdateInput, actor: Actor) {
    const post = await this.find(id, actor);
    if (post.authorId !== actor.id) throw new ForbiddenException("Only the author can edit this");
    await this.checkGame(body.gameId);
    const updated = await this.prisma.post.update({ where: { id }, data: body, include: include(actor) });
    return this.present(updated, actor, true);
  }

  async remove(id: string, actor: Actor) {
    const post = await this.find(id, actor);
    if (post.authorId !== actor.id && !isStaff(actor)) throw new ForbiddenException("Only the author can delete this");
    await this.prisma.post.delete({ where: { id } });
  }

  /** Moderators hide rather than delete, so a mistake can be undone (KNO-06). */
  async setHidden(id: string, hidden: boolean, actor: Actor) {
    await this.find(id, actor);
    const updated = await this.prisma.post.update({
      where: { id },
      data: hidden ? { hiddenAt: new Date(), hiddenById: actor.id } : { hiddenAt: null, hiddenById: null },
      include: include(actor),
    });
    return this.present(updated, actor, true);
  }

  /** Upvote or take it back (KNO-03). Safe to repeat: the count only moves when a vote row really changes. */
  async setVote(id: string, voted: boolean, actor: Actor) {
    const post = await this.find(id, actor);
    if (post.authorId === actor.id) throw new BadRequestException("You can't upvote your own post");
    const voteCount = await this.prisma.$transaction(async (tx) => {
      const { count } = voted
        ? await tx.postVote.createMany({ data: { postId: id, userId: actor.id }, skipDuplicates: true })
        : await tx.postVote.deleteMany({ where: { postId: id, userId: actor.id } });
      const updated = await tx.post.update({ where: { id }, data: { voteCount: { increment: voted ? count : -count } }, select: { voteCount: true } });
      return updated.voteCount;
    });
    return { voted, voteCount };
  }
}
