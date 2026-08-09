import { firstJsonError } from "./jsoncheck.ts";

export type WebhookResult = {
  status: number;
  body: unknown;
};

export async function postWebhook(url: string, payload: unknown): Promise<WebhookResult> {
  const response = await fetch(url, {
    method: "POST",
    headers: {
      "content-type": "application/json",
      accept: "application/json",
    },
    body: JSON.stringify(payload),
  });
  const text = await response.text();
  const error = firstJsonError(text);
  if (!response.ok) {
    throw new Error(`webhook ${response.status}: ${text.slice(0, 160)}`);
  }
  if (error !== null) {
    throw new Error(`invalid webhook JSON at byte ${error.byte}: ${error.message}`);
  }
  return { status: response.status, body: JSON.parse(text) as unknown };
}
