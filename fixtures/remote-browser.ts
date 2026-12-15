import type { Browser, PlaywrightWorkerArgs } from '@playwright/test';

// Connects a worker to a remote Chromium over CDP, or returns null to use a local browser.
//   EMBODY=1         TestMu Embody cloud Chrome, with LT_USERNAME and LT_ACCESS_KEY
//   CDP_ENDPOINT=…   any other CDP endpoint (ws://, wss:// or http://)

const EMBODY_ENDPOINT = 'wss://embody-api.lambdatest.com/agent/browser';

export function remoteBrowserMode(): 'embody' | 'cdp' | null {
  if (process.env.EMBODY === '1') return 'embody';
  if (process.env.CDP_ENDPOINT) return 'cdp';
  return null;
}

// A connect error can echo the endpoint URL or request headers, so report only the HTTP status.
function statusOnly(target: string, secret: string) {
  return (e: unknown): never => {
    const status = String((e as Error)?.message).match(/WebSocket error: \S+ (\d{3})\b/)?.[1];
    throw new Error(
      status
        ? `${target} refused the connection: HTTP ${status}`
        : `Could not connect to ${target} (details withheld: they can contain ${secret})`,
    );
  };
}

export async function connectRemoteBrowser(playwright: PlaywrightWorkerArgs['playwright']): Promise<Browser> {
  if (remoteBrowserMode() === 'cdp') {
    return playwright.chromium
      .connectOverCDP(process.env.CDP_ENDPOINT!, { timeout: 120_000 })
      .catch(statusOnly('CDP_ENDPOINT', 'its URL and token'));
  }

  const user = process.env.LT_USERNAME;
  const accessKey = process.env.LT_ACCESS_KEY;
  if (!user || !accessKey) throw new Error('Set LT_USERNAME and LT_ACCESS_KEY to run on TestMu Embody.');

  // Optional browser settings, e.g. {"geoLocation":"DE"} or {"tunnel":true,"tunnelName":"dev"}.
  // Credentials never go here: they travel in the Authorization header.
  const capabilities = process.env.EMBODY_CAPABILITIES || '{}';
  JSON.parse(capabilities); // fail early on invalid JSON
  const url = `${EMBODY_ENDPOINT}?capabilities=${encodeURIComponent(capabilities)}`;
  const headers = { Authorization: `Basic ${Buffer.from(`${user}:${accessKey}`).toString('base64')}` };

  // The 120 s timeout covers the queue when every warm browser is busy.
  return playwright.chromium
    .connectOverCDP(url, { headers, timeout: 120_000 })
    .catch(statusOnly('TestMu Embody', 'the access key'));
}
