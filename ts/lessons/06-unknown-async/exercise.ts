export type User = { id: number; name: string };

export function parseUser(data: unknown): User {
  return data as User; // TODO: check it instead of casting
}

export async function loadUsers(ids: number[], fetcher: (id: number) => Promise<unknown>): Promise<User[]> {
  return []; // TODO: parallel, skip failures, keep order
}
