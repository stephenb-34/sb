export default function imageLoader({ src, width }: { src: string; width: number }) {
  return `/images/${src}-${width}.webp`;
}
