import { carPhoto, carPhotoAttribution } from "@/lib/car-images";

export function CarPhotoCredit({ imageKey, imageUrl }: { imageKey: string; imageUrl?: string }) {
  if (imageUrl && imageUrl !== carPhoto(imageKey)) return null;
  const { author, license, href } = carPhotoAttribution(imageKey);
  return (
    <p className="px-2 py-1 text-[10px] leading-tight text-muted">
      Фото: <a href={href} target="_blank" rel="noreferrer" className="underline decoration-dotted hover:text-ink">{author} · Wikimedia Commons · {license}</a>
    </p>
  );
}
