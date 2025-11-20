import type { Page } from "@playwright/test";

type GraphQLBody = {
  operationName?: string;
  variables?: Record<string, unknown>;
  query?: string;
};

type GraphQLHandler = (
  request: Required<Pick<GraphQLBody, "operationName">> & GraphQLBody,
) => Promise<unknown> | unknown;

/**
 * Infer the operation name from a GraphQL query
 *
 * @param query - The GraphQL query to infer the operation name from
 * @returns The operation name
 */
function inferOperationName(query?: string) {
  if (!query) return "";
  const match = /\b(?:query|mutation)\s+([A-Za-z0-9_]+)/.exec(query);
  return match?.[1] ?? "";
}

/**
 * Sets up GraphQL mocks for a Playwright page
 *
 * @param page - The Playwright page object
 * @param handlers - The GraphQL handlers to use
 */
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

    if (opName) {
      const bodyWithOpName = { ...parsed, operationName: opName } as Required<Pick<GraphQLBody, "operationName">> & GraphQLBody;
    }

    if (!handler) {
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({ data: {} }),
      });
      return;
    }

    const payload = await handler({ ...parsed, operationName: opName });
    
    // Debug: log response
    if (opName) {
      console.log(`[GraphQL Mock] Response for ${opName}:`, JSON.stringify(payload).substring(0, 200));
    }

    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify(payload ?? { data: {} }),
    });
  });
}
