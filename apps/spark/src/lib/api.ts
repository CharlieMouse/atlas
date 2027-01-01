export async function fetchJson<T>(
  input: RequestInfo | URL,
  init?: RequestInit,
): Promise<T> {
  const res = await fetch(input, init);
  const text = await res.text();

  let data: unknown = null;
  if (text.trim().length > 0) {
    try {
      data = JSON.parse(text);
    } catch {
      if (!res.ok) {
        throw new Error(
          `Request failed (HTTP ${res.status}). Ensure @atlas/intake-engine is running on port 3001.`,
        );
      }
      throw new Error(`Invalid JSON response from ${String(input)}`);
    }
  }

  if (!res.ok) {
    const errMsg =
      typeof data === "object" &&
      data !== null &&
      "error" in data &&
      typeof (data as { error?: unknown }).error === "string"
        ? (data as { error: string }).error
        : `Intake Engine API unreachable or failed (HTTP ${res.status}). Ensure @atlas/intake-engine is running on port 3001.`;
    throw new Error(errMsg);
  }

  if (data === null) {
    throw new Error(
      `Empty response from ${String(input)} (HTTP ${res.status}). Ensure @atlas/intake-engine is running on port 3001.`,
    );
  }

  return data as T;
}
