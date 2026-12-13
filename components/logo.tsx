import Image from "next/image";
import Link from "next/link";

const DEFAULT_LOGO = "/logo/logo-infinity-metallic-wordmark.png";

export function Logo({
  variant = "header",
  imageSrc = "",
}: {
  variant?: "header" | "hero";
  imageSrc?: string;
}) {
  const hero = variant === "hero";
  const src = imageSrc || DEFAULT_LOGO;

  const image = (
    <Image
      src={src}
      alt="Infinity Topup Center"
      width={1920}
      height={629}
      sizes={hero ? "(min-width: 1024px) 440px, 280px" : "240px"}
      className={
        hero
          ? "h-28 w-auto object-contain sm:h-36 lg:h-44"
          : "h-[68px] w-auto object-contain"
      }
      priority={!hero}
      unoptimized={src.startsWith("http")}
    />
  );

  if (hero) return image;

  return (
    <Link href="/" className="shrink-0 rounded-sm" aria-label="Infinity Topup Center หน้าแรก">
      {image}
    </Link>
  );
}
