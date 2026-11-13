import { API, as, createTestApp, makeUser, resetDb, seededGame, type TestContext } from "./helpers";

describe("Knowledge sharing: guides and news (KNO-01, KNO-03 to KNO-06)", () => {
  let ctx: TestContext;
  let author: { id: string };
  let reader: { id: string };
  let moderator: { id: string };
  let guideId: string;

  const guide = (overrides: Record<string, unknown> = {}) => ({ kind: "guide", title: "Holding B site", body: "## Setup\n\nSmoke **main** first.", ...overrides });

  beforeAll(async () => {
    ctx = await createTestApp();
    await resetDb(ctx);
    author = await makeUser(ctx);
    reader = await makeUser(ctx);
    moderator = await makeUser(ctx, { roles: ["moderator"] });
  });
  afterAll(() => ctx.app.close());

  it("an approved player writes a guide tagged with a game", async () => {
    const game = await seededGame(ctx);
    const res = await ctx.http().post(`${API}/posts`).set(as(author.id)).send(guide({ gameId: game.id })).expect(201);
    expect(res.body).toMatchObject({ kind: "guide", title: "Holding B site", game: { id: game.id }, voteCount: 0, hidden: false, viewer: { canEdit: true, canHide: false } });
    guideId = res.body.id;
    await ctx.http().post(`${API}/posts`).set(as(author.id)).send(guide({ gameId: "no-such-game" })).expect(400);
    await ctx.http().post(`${API}/posts`).set(as(author.id)).send(guide({ title: "x" })).expect(400);
  });

  it("only admins, organizers and moderators publish news (KNO-04)", async () => {
    const news = { kind: "news", title: "Patch 9.2 notes", body: "Agent changes." };
    await ctx.http().post(`${API}/posts`).set(as(author.id)).send(news).expect(403);
    const organizer = await makeUser(ctx, { roles: ["player", "organizer"] });
    await ctx.http().post(`${API}/posts`).set(as(organizer.id)).send(news).expect(201);
    await ctx.http().post(`${API}/posts`).set(as(moderator.id)).send(news).expect(201);
  });

  it("waiting and suspended users can read but not write (ACC-06, MOD-06)", async () => {
    const waiting = await makeUser(ctx, { status: "pending" });
    await ctx.prisma.approvalRequest.create({ data: { userId: waiting.id } });
    const suspended = await makeUser(ctx, { status: "suspended", suspendedUntil: new Date(Date.now() + 86_400_000) });
    for (const user of [waiting, suspended]) {
      await ctx.http().get(`${API}/posts/${guideId}`).set(as(user.id)).expect(200);
      await ctx.http().post(`${API}/posts`).set(as(user.id)).send(guide()).expect(403);
      await ctx.http().put(`${API}/posts/${guideId}/vote`).set(as(user.id)).expect(403);
    }
  });

  it("upvotes count once each, can be taken back, and never for your own post (KNO-03)", async () => {
    await ctx.http().put(`${API}/posts/${guideId}/vote`).set(as(author.id)).expect(400);
    await ctx.http().put(`${API}/posts/${guideId}/vote`).set(as(reader.id)).expect(200);
    const again = await ctx.http().put(`${API}/posts/${guideId}/vote`).set(as(reader.id)).expect(200);
    expect(again.body).toEqual({ voted: true, voteCount: 1 });
    const seen = await ctx.http().get(`${API}/posts/${guideId}`).set(as(reader.id)).expect(200);
    expect(seen.body.viewer.voted).toBe(true);
    const back = await ctx.http().delete(`${API}/posts/${guideId}/vote`).set(as(reader.id)).expect(200);
    expect(back.body).toEqual({ voted: false, voteCount: 0 });
    await ctx.http().delete(`${API}/posts/${guideId}/vote`).set(as(reader.id)).expect(200);
    await ctx.http().put(`${API}/posts/${guideId}/vote`).set(as(reader.id)).expect(200);
  });

  it("lists by kind, searches, filters by game and sorts by upvotes (KNO-05)", async () => {
    const other = await ctx.http().post(`${API}/posts`).set(as(reader.id)).send(guide({ title: "Jungle pathing basics", body: "Start at buff." })).expect(201);
    const game = await seededGame(ctx);

    const newest = await ctx.http().get(`${API}/posts`).set(as(reader.id)).expect(200);
    expect(newest.body.items.map((p: { id: string }) => p.id)).toEqual([other.body.id, guideId]);
    expect(newest.body.items[1].excerpt).toBe("Setup Smoke main first.");
    expect(newest.body.items[1].body).toBeUndefined();

    const top = await ctx.http().get(`${API}/posts?sort=top`).set(as(reader.id)).expect(200);
    expect(top.body.items[0].id).toBe(guideId);

    const search = await ctx.http().get(`${API}/posts?q=JUNGLE`).set(as(reader.id)).expect(200);
    expect(search.body.items.map((p: { id: string }) => p.id)).toEqual([other.body.id]);

    const byGame = await ctx.http().get(`${API}/posts?gameId=${game.id}`).set(as(reader.id)).expect(200);
    expect(byGame.body.items.map((p: { id: string }) => p.id)).toEqual([guideId]);

    const news = await ctx.http().get(`${API}/posts?kind=news`).set(as(reader.id)).expect(200);
    expect(news.body.items).toHaveLength(2);

    const paged = await ctx.http().get(`${API}/posts?limit=1`).set(as(reader.id)).expect(200);
    const next = await ctx.http().get(`${API}/posts?limit=1&cursor=${paged.body.nextCursor}`).set(as(reader.id)).expect(200);
    expect(next.body.items[0].id).toBe(guideId);
  });

  it("only the author edits; a moderator hides and unhides (KNO-06)", async () => {
    await ctx.http().patch(`${API}/posts/${guideId}`).set(as(reader.id)).send({ title: "Hijacked" }).expect(403);
    const edited = await ctx.http().patch(`${API}/posts/${guideId}`).set(as(author.id)).send({ title: "Holding B site, updated" }).expect(200);
    expect(edited.body.title).toBe("Holding B site, updated");

    await ctx.http().patch(`${API}/posts/${guideId}/hidden`).set(as(reader.id)).send({ hidden: true }).expect(403);
    await ctx.http().patch(`${API}/posts/${guideId}/hidden`).set(as(moderator.id)).send({ hidden: true }).expect(200);
    await ctx.http().get(`${API}/posts/${guideId}`).set(as(reader.id)).expect(404);
    const list = await ctx.http().get(`${API}/posts`).set(as(reader.id)).expect(200);
    expect(list.body.items.map((p: { id: string }) => p.id)).not.toContain(guideId);
    const own = await ctx.http().get(`${API}/posts/${guideId}`).set(as(author.id)).expect(200);
    expect(own.body.hidden).toBe(true);

    await ctx.http().patch(`${API}/posts/${guideId}/hidden`).set(as(moderator.id)).send({ hidden: false }).expect(200);
    await ctx.http().get(`${API}/posts/${guideId}`).set(as(reader.id)).expect(200);
  });

  it("the author or staff can delete, nobody else", async () => {
    await ctx.http().delete(`${API}/posts/${guideId}`).set(as(reader.id)).expect(403);
    await ctx.http().delete(`${API}/posts/${guideId}`).set(as(author.id)).expect(204);
    await ctx.http().get(`${API}/posts/${guideId}`).set(as(author.id)).expect(404);
    expect(await ctx.prisma.postVote.count({ where: { postId: guideId } })).toBe(0);
  });
});
