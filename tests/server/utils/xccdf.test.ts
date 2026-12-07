import { expect, test, vi } from "vitest";

vi.mock("~/db/models", () => ({
  Assessment: {},
  AssessmentItem: {},
  Boundary: {},
  Stig: {},
  StigData: {},
  System: {},
}));
vi.mock("~/server/utils/stigLibrary", () => ({ findStigByStigId: vi.fn() }));

const { asResultArray } = await import("~/server/utils/xccdf");

const ruleResult = (idref: string) => ({
  $: { idref, role: "", severity: "", time: "", version: "", weight: "" },
  result: "pass",
});

test("wraps a single rule-result object in an array", () => {
  const single = ruleResult("xccdf_mil.disa.stig_rule_SV-1_rule");
  expect(asResultArray(single)).toEqual([single]);
});

test("leaves multiple rule-results untouched", () => {
  const many = [
    ruleResult("xccdf_mil.disa.stig_rule_SV-1_rule"),
    ruleResult("xccdf_mil.disa.stig_rule_SV-2_rule"),
  ];
  expect(asResultArray(many)).toBe(many);
});

test("returns an empty array when the file has no rule-results", () => {
  expect(asResultArray(undefined)).toEqual([]);
});
