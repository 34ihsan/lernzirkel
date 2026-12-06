import cron from "node-cron";
import { publishDuePosts } from "./publish-due-posts";
import { refreshExpiringMetaTokens } from "@/actions/social-accounts";

declare global {
  // eslint-disable-next-line no-var
  var __socialCronStarted: boolean | undefined;
}

export function startSocialScheduler(): void {
  if (globalThis.__socialCronStarted) return;
  globalThis.__socialCronStarted = true;

  cron.schedule("* * * * *", () => {
    publishDuePosts().catch((error) => {
      console.error("Error running scheduled social post publish job:", error);
    });
  });

  cron.schedule("0 3 * * *", () => {
    refreshExpiringMetaTokens().catch((error) => {
      console.error("Error running scheduled Meta token refresh job:", error);
    });
  });
}
