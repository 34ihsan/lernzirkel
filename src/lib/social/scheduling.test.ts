import { describe, it, expect } from "vitest";
import { isPostDue, computeOverallStatus } from "./scheduling";

describe("isPostDue", () => {
  it("true döner: SCHEDULED ve zamanı gelmiş", () => {
    expect(isPostDue("SCHEDULED", new Date("2026-01-01T10:00:00Z"), new Date("2026-01-01T10:00:00Z"))).toBe(true);
  });
  it("false döner: zamanı henüz gelmemiş", () => {
    expect(isPostDue("SCHEDULED", new Date("2026-01-01T10:00:00Z"), new Date("2026-01-01T09:59:00Z"))).toBe(false);
  });
  it("false döner: status SCHEDULED değilse (örn. DRAFT_PENDING_REVIEW)", () => {
    expect(isPostDue("DRAFT_PENDING_REVIEW", new Date("2026-01-01T10:00:00Z"), new Date("2026-01-01T11:00:00Z"))).toBe(false);
  });
});

describe("computeOverallStatus", () => {
  it("hepsi PUBLISHED -> PUBLISHED", () => {
    expect(computeOverallStatus(["PUBLISHED", "PUBLISHED"])).toBe("PUBLISHED");
  });
  it("hepsi FAILED -> FAILED", () => {
    expect(computeOverallStatus(["FAILED", "FAILED"])).toBe("FAILED");
  });
  it("karışık (biri PUBLISHED biri FAILED) -> PARTIAL_FAILURE", () => {
    expect(computeOverallStatus(["PUBLISHED", "FAILED"])).toBe("PARTIAL_FAILURE");
  });
  it("hâlâ PENDING olan varsa hata fırlatır", () => {
    expect(() => computeOverallStatus(["PUBLISHED", "PENDING"])).toThrow();
  });
});
