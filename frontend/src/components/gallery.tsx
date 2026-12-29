"use client";

import Image from "next/image";
import { useState } from "react";

export default function Gallery({
  name,
  images,
}: {
  name: string;
  images: string[];
}) {
  const [selected, setSelected] = useState(0);
  return (
    <div className="min-w-0">
      <Image
        src={images[selected]}
        alt={`${name}, view ${selected + 1}`}
        width={800}
        height={800}
        sizes="(min-width: 768px) 480px, 100vw"
        loading="eager"
        className="aspect-square w-full rounded-xl border bg-white object-contain"
      />
      <div className="mt-4 grid grid-cols-4 gap-3">
        {images.map((src, index) => (
          <button
            key={src}
            aria-label={`Show view ${index + 1}`}
            aria-pressed={selected === index}
            onClick={() => setSelected(index)}
            className="cursor-pointer overflow-hidden rounded-lg border bg-white hover:border-foreground aria-pressed:ring-2 aria-pressed:ring-foreground aria-pressed:ring-offset-2"
          >
            <Image
              src={src}
              alt=""
              width={150}
              height={150}
              className="aspect-square w-full object-contain"
            />
          </button>
        ))}
      </div>
    </div>
  );
}
