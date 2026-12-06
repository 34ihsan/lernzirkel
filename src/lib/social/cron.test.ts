import { describe, it, expect, vi, beforeEach } from "vitest";

const { scheduleMock, refreshMock } = vi.hoisted(() => ({
  scheduleMock: vi.fn(),
  refreshMock: vi.fn().mockResolvedValue({ refreshed: 0, failed: 0 }),
}));
vi.mock("node-cron", () => ({ default: { schedule: scheduleMock } }));
vi.mock("./publish-due-posts", () => ({ publishDuePosts: vi.fn().mockResolvedValue({}) }));
vi.mock("@/actions/social-accounts", () => ({ refreshExpiringMetaTokens: refreshMock }));

import { startSocialScheduler } from "./cron";

describe("startSocialScheduler", () => {
  beforeEach(() => {
    globalThis.__socialCronStarted = undefined;
    scheduleMock.mockClear();
    refreshMock.mockClear();
  });

  it("süresi dolmak üzere olan Meta token'larını yenilemek için ayrı bir zamanlanmış görev kurar", async () => {
    startSocialScheduler();
    expect(scheduleMock).toHaveBeenCalledTimes(2);

    const refreshJobCallback = scheduleMock.mock.calls[1][1];
    await refreshJobCallback();
    expect(refreshMock).toHaveBeenCalled();
  });
});
