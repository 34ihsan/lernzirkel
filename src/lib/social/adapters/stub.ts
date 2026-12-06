import type { SocialPlatformAdapter } from "../types";

export function makeStubAdapter(platformName: string): SocialPlatformAdapter {
  return {
    async publish() {
      throw new Error(`${platformName} için yayınlama henüz desteklenmiyor`);
    },
  };
}
