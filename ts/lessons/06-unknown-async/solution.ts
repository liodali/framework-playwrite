export type User = { id: number; name: string };

export function parseUser(data: unknown): User {
  if (typeof data === "object" && data !== null && "id" in data && "name" in data
    && typeof data.id === "number" && typeof data.name === "string") {
    return { id: data.id, name: data.name };
  }
  throw new Error("Invalid user");
}

export async function loadUsers(ids: number[], fetcher: (id: number) => Promise<unknown>): Promise<User[]> {
  const results = await Promise.allSettled(ids.map(async (id) => parseUser(await fetcher(id))));
  return results.flatMap((r) => (r.status === "fulfilled" ? [r.value] : []));
}
