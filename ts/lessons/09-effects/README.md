# 09 · Effects
`useEffect` synchronises with something outside React (network, timer, subscription).
Return a cleanup so old work cannot overwrite new work.

```tsx
useEffect(() => {
  let stale = false;
  search(query).then(r => { if (!stale) setResults(r); });
  return () => { stale = true; };
}, [query]);
```
**Exercise:** show "Loading…", then the greeting for `id`. A slow old answer must never replace a newer one.
