export async function register() {
  if (process.env.NEXT_RUNTIME === "nodejs") {
    const { startSocialScheduler } = await import("@/lib/social/cron");
    startSocialScheduler();
  }
}
