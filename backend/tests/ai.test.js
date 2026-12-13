import { afterEach, describe, expect, it, vi } from "vitest";
import { newUser } from "./helpers.js";

// Gemini is replaced by a fake: the tests are free, fast and always give the same answer
function fakeGemini(answer) {
  const realFetch = globalThis.fetch;
  return vi.spyOn(globalThis, "fetch").mockImplementation((url, options) => {
    if (!String(url).includes("generativelanguage.googleapis.com")) return realFetch(url, options);
    const body = { candidates: [{ content: { parts: [{ text: JSON.stringify(answer) }] }, finishReason: "STOP" }] };
    return Promise.resolve(new Response(JSON.stringify(body), { status: 200, headers: { "Content-Type": "application/json" } }));
  });
}

const jobAd =
  "Backend Intern at Acme, Lisbon. You build REST APIs with Node.js and MongoDB. " +
  "Please send your CV, a cover letter and your transcript of records before the deadline.";

afterEach(() => vi.restoreAllMocks());

describe("AI assistant", () => {
  it("adds the documents found in the job ad, without duplicates", async () => {
    const { agent } = await newUser();
    const id = (
      await agent.post("/api/applications").send({
        company: "Acme", position: "Backend Intern", notes: jobAd,
        checklist: [{ label: "CV", done: true }],
      })
    ).body.application._id;

    const spy = fakeGemini({ documents: ["cv", "Cover letter", "Transcript of records", "Cover letter"] });
    const res = await agent.post(`/api/applications/${id}/checklist/suggest`);

    expect(res.status).toBe(200);
    expect(res.body.added).toBe(2);
    expect(res.body.application.checklist).toEqual([
      { label: "CV", done: true }, // kept, with its tick
      { label: "Cover letter", done: false },
      { label: "Transcript of records", done: false },
    ]);
    // The job ad is sent inside <job_ad> tags (protection against prompt injection)
    const sent = JSON.parse(spy.mock.calls.find(([url]) => String(url).includes("generativelanguage"))[1].body);
    expect(JSON.stringify(sent)).toContain("<job_ad>");
  });

  it("needs the job ad text before calling the AI", async () => {
    const { agent } = await newUser();
    const id = (await agent.post("/api/applications").send({ company: "Acme", position: "Intern" })).body.application._id;
    const spy = fakeGemini({ documents: [] });

    const res = await agent.post(`/api/applications/${id}/checklist/suggest`);
    expect(res.status).toBe(400);
    expect(spy.mock.calls.some(([url]) => String(url).includes("generativelanguage"))).toBe(false); // no quota wasted
  });

  it("cleans what the AI returns before using it", async () => {
    const { agent } = await newUser();
    fakeGemini({
      company: "  Acme  ",
      position: "P".repeat(500), // far too long
      type: "astronaut",         // not a valid type
      deadline: "next friday",   // not a date
      contactEmail: "not-an-email",
    });

    const res = await agent.post("/api/ai/extract").send({ text: jobAd });
    expect(res.status).toBe(200);
    expect(res.body.draft.company).toBe("Acme");
    expect(res.body.draft.position).toHaveLength(120);
    expect(res.body.draft.type).toBeUndefined();
    expect(res.body.draft.deadline).toBe("");
    expect(res.body.draft.contact.email).toBe("");
  });

  it("asks for a CV before the match analysis", async () => {
    const { agent } = await newUser();
    const id = (await agent.post("/api/applications").send({ company: "Acme", position: "Intern", notes: jobAd })).body.application._id;
    const res = await agent.post(`/api/applications/${id}/analyze`);
    expect(res.status).toBe(400);
    expect(res.body.message).toMatch(/CV/);
  });
});
