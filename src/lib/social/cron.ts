import cron from "node-cron";
import { publishDuePosts } from "./publish-due-posts";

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
}
