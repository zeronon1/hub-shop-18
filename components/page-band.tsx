import Image from "next/image";

export function PageBand({
  eyebrow,
  title,
  text,
}: {
  eyebrow: string;
  title: string;
  text: string;
}) {
  return (
    <section className="relative isolate overflow-hidden border-b border-white/10">
      <Image
        src="/banner/banner-hero-ember-arena.jpg"
        alt=""
        fill
        priority
        sizes="100vw"
        className="object-cover object-center"
      />
      <div className="absolute inset-0 bg-gradient-to-r from-ground via-ground/85 to-ground/30" />
      <div className="relative mx-auto max-w-6xl px-4 py-10 sm:py-14">
        <p className="text-sm font-semibold text-gold">{eyebrow}</p>
        <h1 className="mt-1 text-3xl font-bold sm:text-4xl">{title}</h1>
        <p className="mt-2 max-w-xl text-sm leading-6 text-muted sm:text-base">{text}</p>
      </div>
    </section>
  );
}
