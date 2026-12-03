import type { Body } from "@/lib/data";
import { carPhoto, carPhotoAttribution } from "@/lib/car-images";

export function CarImage({
  body,
  hue: _hue,
  imageKey,
  imageUrl,
  className = "",
}: {
  body: Body;
  hue: number;
  imageKey?: string;
  imageUrl?: string;
  className?: string;
}) {
  const photoKey = imageKey ?? body;
  const source = imageUrl || carPhoto(photoKey);
  const attribution = source === carPhoto(photoKey) ? carPhotoAttribution(photoKey) : null;
  return (
    <figure className="h-full w-full">
      <img src={source} alt={`Фотография автомобиля: ${photoKey.replaceAll("/", " ")}`} loading="lazy" className={`block h-full w-full object-cover ${className}`} />
      {attribution && <figcaption className="sr-only">Фото: {attribution.author}, Wikimedia Commons, {attribution.license}.</figcaption>}
    </figure>
  );
}
