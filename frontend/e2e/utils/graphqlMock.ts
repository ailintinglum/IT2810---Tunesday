import type { Page } from "@playwright/test";

type GraphQLBody = {
  operationName?: string;
  variables?: Record<string, unknown>;
  query?: string;
};

type GraphQLHandler = (
  request: Required<Pick<GraphQLBody, "operationName">> & GraphQLBody,
) => Promise<unknown> | unknown;

function inferOperationName(query?: string) {
  if (!query) return "";
  const match = /\b(?:query|mutation)\s+([A-Za-z0-9_]+)/.exec(query);
  return match?.[1] ?? "";
}

export async function setupGraphQLMocks(
  page: Page,
  handlers: Record<string, GraphQLHandler>,
) {
  await page.route("**/graphql", async (route) => {
    const request = route.request();
    const bodyText = request.postData() || "{}";
    const parsed = JSON.parse(bodyText) as GraphQLBody;
    const opName = parsed.operationName ?? inferOperationName(parsed.query);
    const handler = handlers[opName] ?? handlers["*"];

    if (!handler) {
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({ data: {} }),
      });
      return;
    }

    const payload = await handler({ ...parsed, operationName: opName });

    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify(payload ?? { data: {} }),
    });
  });
}
