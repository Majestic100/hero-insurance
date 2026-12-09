/**
 * Which GoHighLevel pipeline stage and opportunity status a lead gets for
 * the partner's current status. Pure, so it is unit tested. The stage
 * names must exist in the partner's pipeline in GHL (exact names, case
 * and spaces ignored); see src/lib/integrations/ghl/README.md.
 */

export const GHL_STAGE_NAMES = {
  new: "Ny lead",
  contacted: "Kontaktet",
  quoted: "Tilbud givet",
  sold: "Solgt",
  bad: "Dårligt lead",
} as const;

export type GhlOpportunityTarget = {
  stageName: string;
  status: "open" | "won" | "lost";
};

/** null: delivered, but the partner has not reported anything yet. */
export function opportunityTarget(partnerStatus: string | null): GhlOpportunityTarget {
  switch (partnerStatus) {
    case null:
      return { stageName: GHL_STAGE_NAMES.new, status: "open" };
    case "contacted":
      return { stageName: GHL_STAGE_NAMES.contacted, status: "open" };
    case "quoted":
      return { stageName: GHL_STAGE_NAMES.quoted, status: "open" };
    case "sold":
      return { stageName: GHL_STAGE_NAMES.sold, status: "won" };
    default:
      // invalid, not_interested, unreachable: not a good lead for Meta either.
      return { stageName: GHL_STAGE_NAMES.bad, status: "lost" };
  }
}

const normalize = (name: string) => name.normalize("NFC").replace(/\s+/g, " ").trim().toLowerCase();

type Pipeline = { id: string; name: string; stages: { id: string; name: string }[] };

/** The pipeline and stage ids for a target, or why they cannot be found. */
export function findStage(
  pipelines: readonly Pipeline[],
  pipelineName: string,
  stageName: string,
): { pipelineId: string; stageId: string } | { error: "no_pipeline" | "no_stage" } {
  const pipeline = pipelines.find((item) => normalize(item.name) === normalize(pipelineName));
  if (!pipeline) return { error: "no_pipeline" };
  const stage = pipeline.stages.find((item) => normalize(item.name) === normalize(stageName));
  if (!stage) return { error: "no_stage" };
  return { pipelineId: pipeline.id, stageId: stage.id };
}

/** E.164, as the follow-up payload sends it, so GHL matches the same contact. */
export function ghlPhone(phone: string): string {
  const digits = phone.replace(/\D/g, "");
  return digits.length === 8 ? `+45${digits}` : `+${digits}`;
}

export type GhlOpportunityFields = {
  locationId: string;
  pipelineId: string;
  pipelineStageId: string;
  status: GhlOpportunityTarget["status"];
  name: string;
};

/**
 * The GHL call that puts one delivery on the board. A delivery without an
 * opportunity yet gets a new one (POST /opportunities/), so a customer who
 * asks twice gets two cards; `/opportunities/upsert` would instead reuse
 * the contact's existing card in the pipeline and overwrite it. After that
 * only the remembered card is moved (PUT /opportunities/{id}).
 */
export function opportunityRequest(
  existingId: string | null,
  contactId: string,
  fields: GhlOpportunityFields,
): { method: "POST" | "PUT"; path: string; body: Record<string, string> } {
  if (existingId) {
    // The update endpoint takes no locationId or contactId.
    const { pipelineId, pipelineStageId, status, name } = fields;
    return {
      method: "PUT",
      path: `/opportunities/${encodeURIComponent(existingId)}`,
      body: { pipelineId, pipelineStageId, status, name },
    };
  }
  return { method: "POST", path: "/opportunities/", body: { ...fields, contactId } };
}
