# 14 · Server state with TanStack Query
Data owned by a server is a **cache**, not app state: it can be stale, loading or failed.

```tsx
const { data, isPending, isError } = useQuery({ queryKey: ["users"], queryFn: fetchUsers });
```
**Exercise:** show "Loading…", "Failed", or the names.
