export function FilmThumbnail({ url }: { url: string }) {
  return (
    <video
      src={`${url}#t=0.5`}
      muted
      playsInline
      preload="metadata"
      style={{ width: "100%", height: "100%", objectFit: "cover" }}
    />
  );
}
