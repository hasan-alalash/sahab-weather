import { beforeEach, describe, expect, it, vi } from "vitest";
import { searchCity, getWeather } from "../src/services/weatherService";

function response(body, status = 200) {
  return {
    ok: status >= 200 && status < 300,
    status,
    json: vi.fn().mockResolvedValue(body),
  };
}

describe("weather services", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it("searches for a city using the selected language", async () => {
    globalThis.fetch = vi.fn().mockResolvedValue(
      response({
        results: [
          {
            id: 1,
            name: "Damascus",
            latitude: 33.5,
            longitude: 36.3,
          },
        ],
      }),
    );

    const results = await searchCity("Damascus", "en");

    expect(results).toHaveLength(1);
    expect(globalThis.fetch).toHaveBeenCalledWith(
      expect.stringContaining("language=en"),
      expect.objectContaining({ signal: undefined }),
    );
  });

  it("returns an empty list when no city is found", async () => {
    globalThis.fetch = vi.fn().mockResolvedValue(response({ results: [] }));

    await expect(searchCity("not-a-real-city", "ar")).resolves.toEqual([]);
  });

  it("validates weather coordinates before making a request", async () => {
    globalThis.fetch = vi.fn();

    await expect(getWeather(120, 36)).rejects.toMatchObject({
      code: "INVALID_COORDINATES",
    });
    expect(globalThis.fetch).not.toHaveBeenCalled();
  });

  it("rejects incomplete weather responses", async () => {
    globalThis.fetch = vi.fn().mockResolvedValue(response({ current: {} }));

    await expect(getWeather(33.5, 36.3)).rejects.toMatchObject({
      code: "INVALID_RESPONSE",
    });
  });
});
