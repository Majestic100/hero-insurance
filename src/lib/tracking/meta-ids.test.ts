import { describe, expect, it } from "vitest";

import { parseFbc } from "./meta-ids";

describe("parseFbc", () => {
  it("accepts Meta's _fbc format", () => {
    expect(parseFbc("fb.1.1733750000000.IwAR2abc_DEF-123")).toBe("fb.1.1733750000000.IwAR2abc_DEF-123");
  });

  it.each([undefined, 42, "", "fb.1.abc.x", "fb.1.1733750000000.", "fb.1.1733750000000.a b", `fb.1.1733750000000.${"a".repeat(401)}`])(
    "rejects %s",
    (value) => {
      expect(parseFbc(value)).toBeUndefined();
    },
  );
});
