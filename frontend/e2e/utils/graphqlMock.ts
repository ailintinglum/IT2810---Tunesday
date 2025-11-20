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

type GenericRecord = Record<string, unknown>;

const guessTypenameForRecord = (record: GenericRecord): string | undefined => {
  if ("title" in record && "artist" in record) return "Song";
  if ("songIds" in record && "name" in record) return "Playlist";
  if ("time" in record && "totalListenSec" in record) return "ListeningTimelineEntry";
  if ("artist" in record && "totalListenSec" in record) return "TopArtist";
  if ("totalListenSec" in record && "cover" in record) return "TopSong";
  return undefined;
};

function attachTypenames<T>(value: T): T {
  if (Array.isArray(value)) {
    return value.map((item) => attachTypenames(item)) as unknown as T;
  }

  if (value && typeof value === "object") {
    const record = value as GenericRecord;
    const clone: GenericRecord = { ...record };

    if (!("__typename" in clone)) {
      const guessed = guessTypenameForRecord(clone);
      if (guessed) clone.__typename = guessed;
    }

    for (const key of Object.keys(clone)) {
      clone[key] = attachTypenames(clone[key]);
    }

    return clone as T;
  }

  return value;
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
  await page.addInitScript(() => {
    class MockAudio {
      _src = "";
      currentTime = 0;

      play() {
        return Promise.resolve();
      }

      pause() {
        return;
      }

      load() {
        return;
      }

      addEventListener() {
        return;
      }

      removeEventListener() {
        return;
      }

      set src(value: string) {
        this._src = value;
      }

      get src() {
        return this._src;
      }
    }

    window.Audio = MockAudio as unknown as typeof window.Audio;
  });

  await page.route("**/graphql", async (route) => {
    const request = route.request();
    const corsHeaders = {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "GET,POST,OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type,Authorization",
    };

    if (request.method() === "OPTIONS") {
      await route.fulfill({
        status: 204,
        headers: corsHeaders,
        body: "",
      });
      return;
    }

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
        headers: {
          "Content-Type": "application/json; charset=utf-8",
          ...corsHeaders,
        },
        body: JSON.stringify({ data: {} }),
      });
      return;
    }

    const payload = await handler({ ...parsed, operationName: opName });
    const responseWithTypenames = attachTypenames(payload);
    
    // Debug: log response
    if (opName) {
      console.log(
        `[GraphQL Mock] Response for ${opName}:`,
        JSON.stringify(responseWithTypenames).substring(0, 200),
      );
    }

    await route.fulfill({
      status: 200,
      headers: {
        "Content-Type": "application/json; charset=utf-8",
        ...corsHeaders,
      },
      body: JSON.stringify(responseWithTypenames ?? { data: {} }),
    });
  });
}
