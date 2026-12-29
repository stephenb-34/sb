const loaded = new Map<string, Promise<string>>();

async function download(source: string) {
  const response = await fetch(source);
  if (!response.ok) throw new Error(`${source} ${response.status}`);
  return URL.createObjectURL(await response.blob());
}

export function footage(source: string) {
  const known = loaded.get(source);
  if (known) return known;
  const pending = download(source);
  loaded.set(source, pending);
  pending.catch(() => loaded.delete(source));
  return pending;
}
