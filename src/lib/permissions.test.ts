import { describe, it, expect, vi } from "vitest";
vi.mock("@/lib/prisma", () => ({ default: { teamMember: { findUnique: vi.fn() } } }));
vi.mock("@/lib/auth-server", () => ({ requireAdminSession: vi.fn(), getAdminSession: vi.fn() }));
import { EDITABLE_PERMISSION_AREAS } from "./permissions";

describe("EDITABLE_PERMISSION_AREAS", () => {
  it("marketing alanını içerir (sosyal medya yetkisi admin UI'dan ayarlanabilmeli)", () => {
    expect(EDITABLE_PERMISSION_AREAS).toContain("marketing");
  });
});
