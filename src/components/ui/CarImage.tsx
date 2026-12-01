import type { Body } from "@/lib/data";
import { carPhoto, carPhotoAttribution } from "@/lib/car-images";

export function CarImage({
  body,
  hue: _hue,
  imageKey,
  className = "",
}: {
  body: Body;
  hue: number;
  imageKey?: string;
  className?: string;
}) {
  const photoKey = imageKey ?? body;
  const attribution = carPhotoAttribution(photoKey);
  return (
    <figure className="h-full w-full">
      <img src={carPhoto(photoKey)} alt={`Фотография автомобиля: ${photoKey.replaceAll("/", " ")}`} loading="lazy" className={`block h-full w-full object-cover ${className}`} />
      <figcaption className="sr-only">Фото: {attribution.author}, Wikimedia Commons, {attribution.license}.</figcaption>
    </figure>
  );
}
