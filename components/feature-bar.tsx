import Image from "next/image";

type Feature = { image: string; title: string; text: string };

export function FeatureBar({ features }: { features: Feature[] }) {
  if (features.length === 0) return null;
  return (
    <div className="relative mx-auto max-w-[1180px]">
      <div
        aria-hidden
        className="pointer-events-none absolute -inset-x-1 -inset-y-1.5 rounded-[1.7rem] bg-[#ff1420] opacity-55 blur-lg lg:rounded-full"
      />
      <div className="relative rounded-[1.45rem] bg-[linear-gradient(180deg,#ffb4b4_0%,#ff2d36_16%,#ff1420_52%,#9d0610_100%)] p-px shadow-[0_0_18px_rgba(255,18,28,0.72)] lg:rounded-full">
        <ul className="grid grid-cols-2 overflow-hidden rounded-[1.4rem] bg-[#070306] shadow-[inset_0_0_22px_rgba(255,18,32,0.5),inset_0_1px_0_rgba(255,180,180,0.28)] lg:grid-cols-4 lg:rounded-full">
          {features.map((feature, index) => (
            <li
              key={feature.title}
              className="relative flex items-center justify-center gap-2.5 px-3 py-2.5 sm:gap-3 sm:px-4 sm:py-3"
            >
              {index % 2 === 1 ? (
                <span
                  aria-hidden
                  className="absolute inset-y-3 left-0 w-px bg-gradient-to-b from-transparent via-white/55 to-transparent lg:hidden"
                />
              ) : null}
              {index >= 2 ? (
                <span
                  aria-hidden
                  className="absolute inset-x-5 top-0 h-px bg-gradient-to-r from-transparent via-white/40 to-transparent lg:hidden"
                />
              ) : null}
              {index > 0 ? (
                <span
                  aria-hidden
                  className="absolute inset-y-3 left-0 hidden w-px bg-gradient-to-b from-transparent via-white/55 to-transparent lg:block"
                />
              ) : null}
              <Image
                src={feature.image}
                alt=""
                width={72}
                height={72}
                className="h-11 w-11 shrink-0 object-contain sm:h-12 sm:w-12 lg:h-[3.15rem] lg:w-[3.15rem]"
              />
              <div className="min-w-0">
                <p className="text-[13px] leading-tight font-semibold text-white sm:text-sm lg:text-[15px]">
                  {feature.title}
                </p>
                <p className="mt-0.5 text-[12px] leading-tight font-medium text-white sm:text-[13px]">
                  {feature.text}
                </p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
