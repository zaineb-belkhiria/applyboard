import { describe, expect, it } from "vitest";
import { newUser } from "./helpers.js";

const job = { company: "Acme", position: "Backend Intern", location: "Lisbon, Portugal", type: "internship" };

describe("Applications", () => {
  it("creates, reads, updates and deletes an application", async () => {
    const { agent } = await newUser();

    const created = await agent.post("/api/applications").send(job);
    expect(created.status).toBe(201);
    const id = created.body.application._id;
    expect(created.body.application.status).toBe("wishlist");

    expect((await agent.get(`/api/applications/${id}`)).body.application.company).toBe("Acme");

    const updated = await agent.patch(`/api/applications/${id}`).send({ notes: "Call Maria" });
    expect(updated.body.application.notes).toBe("Call Maria");
    expect(updated.body.application.company).toBe("Acme"); // the other fields stay

    expect((await agent.delete(`/api/applications/${id}`)).status).toBe(200);
    expect((await agent.get(`/api/applications/${id}`)).status).toBe(404);
  });

  it("never shows or changes another user's application", async () => {
    const alice = await newUser("Alice");
    const bob = await newUser("Bob");
    const id = (await alice.agent.post("/api/applications").send(job)).body.application._id;

    expect((await bob.agent.get(`/api/applications/${id}`)).status).toBe(404);
    expect((await bob.agent.patch(`/api/applications/${id}`).send({ company: "Hacked" })).status).toBe(404);
    expect((await bob.agent.delete(`/api/applications/${id}`)).status).toBe(404);
    expect((await bob.agent.get("/api/applications")).body.total).toBe(0);
    expect((await alice.agent.get(`/api/applications/${id}`)).body.application.company).toBe("Acme");
  });

  it("ignores an owner sent in the body", async () => {
    const alice = await newUser("Alice");
    const bob = await newUser("Bob");
    const res = await bob.agent.post("/api/applications").send({ ...job, owner: alice.user.id ?? alice.user._id });
    expect(res.body.application.owner).not.toBe(alice.user.id ?? alice.user._id);
  });

  it("refuses bad data", async () => {
    const { agent } = await newUser();
    expect((await agent.post("/api/applications").send({ position: "No company" })).status).toBe(400);
    expect((await agent.post("/api/applications").send({ ...job, status: "hired" })).status).toBe(400);
    // a javascript: link would run code when clicked → must be refused
    expect((await agent.post("/api/applications").send({ ...job, url: "javascript:alert(1)" })).status).toBe(400);
    expect((await agent.get("/api/applications/not-an-id")).status).toBe(400);
  });

  it("searches, filters and paginates", async () => {
    const { agent } = await newUser();
    for (const company of ["Alpha", "Beta", "Gamma"]) await agent.post("/api/applications").send({ ...job, company });
    await agent.post("/api/applications").send({ ...job, company: "Delta", type: "job" });

    expect((await agent.get("/api/applications?q=gam")).body.applications.map((a) => a.company)).toEqual(["Gamma"]);
    expect((await agent.get("/api/applications?type=job")).body.total).toBe(1);

    const page2 = await agent.get("/api/applications?limit=3&page=2&sort=company");
    expect(page2.body).toMatchObject({ total: 4, pages: 2, page: 2 });
    expect(page2.body.applications.map((a) => a.company)).toEqual(["Gamma"]);
  });

  it("records every status change for the timeline", async () => {
    const { agent } = await newUser();
    const id = (await agent.post("/api/applications").send(job)).body.application._id;

    const applied = (await agent.patch(`/api/applications/${id}`).send({ status: "applied" })).body.application;
    expect(applied.appliedAt).toBeTruthy(); // first time "applied" → today's date
    expect(applied.history.map((h) => h.to)).toEqual(["wishlist", "applied"]);

    // A change that is not a status change adds nothing to the history
    const noted = (await agent.patch(`/api/applications/${id}`).send({ notes: "x" })).body.application;
    expect(noted.history).toHaveLength(2);
  });

  it("moves cards on the board and keeps the order", async () => {
    const { agent } = await newUser();
    const a = (await agent.post("/api/applications").send({ ...job, company: "A" })).body.application._id;
    const b = (await agent.post("/api/applications").send({ ...job, company: "B" })).body.application._id;
    await agent.post("/api/applications").send({ ...job, company: "C", status: "interview" });

    // B to the top of "interview"
    const moved = await agent.patch(`/api/applications/${b}/move`).send({ status: "interview", index: 0 });
    expect(moved.status).toBe(200);

    const { board } = (await agent.get("/api/applications/board")).body;
    expect(board.wishlist.map((x) => x.company)).toEqual(["A"]);
    expect(board.interview.map((x) => x.company)).toEqual(["B", "C"]);
    expect(board.offer).toEqual([]);
    expect(board.wishlist[0]._id).toBe(a);
  });

  it("saves the documents checklist", async () => {
    const { agent } = await newUser();
    const id = (await agent.post("/api/applications").send(job)).body.application._id;
    const checklist = [{ label: "CV", done: true }, { label: "Cover letter", done: false }];

    const res = await agent.patch(`/api/applications/${id}`).send({ checklist });
    expect(res.body.application.checklist).toEqual(checklist);

    const tooMany = Array.from({ length: 21 }, (_, i) => ({ label: `Doc ${i}` }));
    expect((await agent.patch(`/api/applications/${id}`).send({ checklist: tooMany })).status).toBe(400);
  });

  it("computes the dashboard numbers", async () => {
    const { agent } = await newUser();
    await agent.post("/api/applications").send({ ...job, status: "applied" });
    await agent.post("/api/applications").send({ ...job, status: "interview" });
    await agent.post("/api/applications").send({ ...job, status: "rejected" });
    await agent.post("/api/applications").send(job); // wishlist: not sent

    const stats = (await agent.get("/api/applications/stats")).body;
    expect(stats.total).toBe(4);
    expect(stats.sent).toBe(3);
    expect(stats.byStatus).toMatchObject({ wishlist: 1, applied: 1, interview: 1, rejected: 1 });
    expect(stats.thisWeek).toBe(1); // only "applied" got an appliedAt date automatically
  });
});
