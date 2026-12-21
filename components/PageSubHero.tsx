import Image from "next/image";
import type { ReactNode } from "react";

interface PageSubHeroProps {
  title: string;
  subtitle: string;
  meta?: string;
  image: string;
  imageAlt: string;
  action?: ReactNode;
}

export function PageSubHero({
  title,
  subtitle,
  meta,
  image,
  imageAlt,
  action,
}: PageSubHeroProps) {
  return (
    <section className="appear-rise relative isolate w-full overflow-hidden bg-[#111111]">
      <Image
        src={image}
        alt={imageAlt}
        fill
        priority
        sizes="100vw"
        className="hero-photo-zoom object-cover opacity-80"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-b from-black/45 via-black/45 to-black/85"
      />
      <div className="relative z-10 mx-auto flex min-h-[380px] w-full max-w-[1400px] flex-col justify-end gap-6 px-4 pt-32 pb-12 md:min-h-[440px] md:px-8 md:pt-36 md:pb-16">
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div className="space-y-3">
            <h1 className="type-h1-page text-white">{title}</h1>
            {meta && (
              <p className="font-mono text-xs tracking-wider text-white/75 uppercase">
                {meta}
              </p>
            )}
          </div>
          <div className="flex flex-col items-start gap-4 md:items-end">
            <p className="max-w-sm text-sm leading-relaxed text-white/85 md:text-right">
              {subtitle}
            </p>
            {action}
          </div>
        </div>
      </div>
    </section>
  );
}
