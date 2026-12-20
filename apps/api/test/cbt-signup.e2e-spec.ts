import { TERMS_VERSION } from "@chill-hub/shared";
import { API, as, createTestApp, lobbyBody, makeUser, newStudentId, resetDb, seededGame } from "./helpers";

it("requires a configured invite and admin approval, without email or email password reset", async () => {
  const ctx = await createTestApp({ CBT_SIGNUP_MODE: "manual_approval" });
  try {
    await resetDb(ctx);
    const game = await seededGame(ctx);
    const admin = await makeUser(ctx, { roles: ["admin"] });
    const email = "cbt-student@chillhub.test";
    const password = "cbt-student-password";
    const body = { name: "Beta Student", email, password, studentIdNumber: newStudentId(), termsVersion: TERMS_VERSION };
    const signUp = (joinCode: string, fields = body) =>
      ctx.http().post(`${API}/auth/sign-up/email`).send({ ...fields, joinCode });

    await signUp("Club-Test").expect(400);
    await ctx.http().put(`${API}/settings/signup_join_code`).set(as(admin.id)).send({ value: "Club-Test" }).expect(200);
    await signUp("wrong-code").expect(400);
    const { body: student } = await signUp("Club-Test").expect(200);
    expect(student.user.emailVerified).toBe(false);
    expect(student.token).toEqual(expect.any(String));
    const session = { Authorization: `Bearer ${student.token}` };
    await ctx.http().get(`${API}/me`).set(session).expect(200).expect(({ body: account }) => {
      expect(account.status).toBe("pending");
    });
    await signUp("Club-Test", { ...body, email: "duplicate@chillhub.test" }).expect(400);
    const { body: request } = await ctx.http().put(`${API}/me/sign-up-details`).set(session)
      .send({ inGameAccount: { gameId: game.id, inGameName: "cbt#1" } }).expect(200);
    await ctx.http().post(`${API}/lobbies`).set(session).send(await lobbyBody(ctx)).expect(403);
    const decision = { decision: "approve" };
    await ctx.http().patch(`${API}/approval-requests/${request.id}`).set(session).send(decision).expect(403);
    await ctx.http().patch(`${API}/approval-requests/${request.id}`).set(as(admin.id)).send(decision).expect(200);
    await ctx.http().post(`${API}/lobbies`).set(session).send(await lobbyBody(ctx)).expect(201);
    await ctx.http().post(`${API}/auth/sign-in/email`).send({ email, password }).expect(200);
    await ctx.http().post(`${API}/auth/email-otp/request-password-reset`).send({ email }).expect(404);
    await ctx.http().post(`${API}/auth/request-password-reset`).send({ email }).expect(404);
    expect(ctx.mail.sent).toHaveLength(0);
  } finally {
    await ctx.app.close();
  }
});
