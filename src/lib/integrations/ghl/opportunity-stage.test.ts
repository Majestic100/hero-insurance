import { describe, expect, it } from "vitest";

import { findStage, ghlPhone, opportunityRequest, opportunityTarget } from "./opportunity-stage";

const pipelines = [
  {
    id: "p1",
    name: "Leads Tryg",
    stages: [
      { id: "s0", name: "Ny lead" },
      { id: "s1", name: "Kontaktet" },
      { id: "s2", name: "Tilbud  givet" },
      { id: "s3", name: "Solgt" },
      { id: "s4", name: "Dårligt lead" },
    ],
  },
];

describe("GHL opportunity stage", () => {
  it("maps partner statuses to stages and statuses", () => {
    expect(opportunityTarget(null)).toEqual({ stageName: "Ny lead", status: "open" });
    expect(opportunityTarget("quoted")).toEqual({ stageName: "Tilbud givet", status: "open" });
    expect(opportunityTarget("sold")).toEqual({ stageName: "Solgt", status: "won" });
    expect(opportunityTarget("invalid").status).toBe("lost");
    expect(opportunityTarget("unreachable").stageName).toBe("Dårligt lead");
  });

  it("finds stages by name, ignoring case and spaces", () => {
    expect(findStage(pipelines, "leads tryg", "Tilbud givet")).toEqual({ pipelineId: "p1", stageId: "s2" });
    expect(findStage(pipelines, "Leads Alm", "Solgt")).toEqual({ error: "no_pipeline" });
    expect(findStage(pipelines, "Leads Tryg", "Tabt")).toEqual({ error: "no_stage" });
  });

  it("formats phone numbers like the follow-up payload", () => {
    expect(ghlPhone("12 34 56 78")).toBe("+4512345678");
    expect(ghlPhone("+46 701234567")).toBe("+46701234567");
  });
});

describe("opportunityRequest", () => {
  const fields = {
    locationId: "loc",
    pipelineId: "p1",
    pipelineStageId: "s0",
    status: "open" as const,
    name: "Indbo (ref. 12345678)",
  };

  it("creates a new card for a delivery's first sync, never an upsert", () => {
    expect(opportunityRequest(null, "c1", fields)).toEqual({
      method: "POST",
      path: "/opportunities/",
      body: { ...fields, contactId: "c1" },
    });
  });

  it("moves the remembered card after that", () => {
    expect(opportunityRequest("opp 1", "c1", { ...fields, pipelineStageId: "s2" })).toEqual({
      method: "PUT",
      path: "/opportunities/opp%201",
      body: { pipelineId: "p1", pipelineStageId: "s2", status: "open", name: "Indbo (ref. 12345678)" },
    });
  });
});
