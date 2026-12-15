import { describe, expect, it } from "vitest";

import { searchReasonRequestSchema } from "./search-reason";

const id = "11111111-1111-4111-8111-111111111111";

describe("searchReasonRequestSchema", () => {
  it("accepts a reason from the list", () => {
    expect(searchReasonRequestSchema.safeParse({ submissionId: id, reason: "bought_home" }).success).toBe(true);
  });

  it("rejects free text and a bad id", () => {
    expect(searchReasonRequestSchema.safeParse({ submissionId: id, reason: "free text" }).success).toBe(false);
    expect(searchReasonRequestSchema.safeParse({ submissionId: "abc", reason: "moving" }).success).toBe(false);
  });
});
