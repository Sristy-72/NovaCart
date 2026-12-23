"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";

import products from "@/lib/products.json";

const slides = [
  { title: "Turn it up", id: 1, color: "bg-[#ffddca]", accent: "bg-[#ffc29e]" },
  { title: "Good reads", id: 81, color: "bg-[#efe2ca]", accent: "bg-[#e6c99a]" },
  { title: "Shirt season", id: 61, color: "bg-[#dbeafa]", accent: "bg-[#bdd8f5]" },
].map(slide => ({ ...slide, ...products.find(product => product.id === slide.id)! }));

export default function Carousel() {
  const [index, setIndex] = useState(0);
  const slide = slides[index];
  return (
    <section aria-label="Featured collections" aria-roledescription="carousel"
      className={`relative isolate flex h-60 items-center overflow-hidden rounded-xl text-neutral-950 md:h-80 lg:h-96 ${slide.color}`}>
      <div className={`absolute -right-[5%] -z-10 aspect-square w-[58%] rounded-full ${slide.accent}`} />
      <Image key={slide.id} src={slide.imageUrls[0]} width={1000} height={1000}
        alt="" preload className="absolute right-[7%] -z-10 h-[80%] w-[40%] rounded-xl object-contain mix-blend-multiply" />
      <div aria-live="polite" className="ml-[8%] sm:ml-[11%]">
        <p className="text-[10px] font-bold tracking-[.22em] uppercase sm:text-xs">New collection</p>
        <h2 className="my-4 max-w-32 text-4xl leading-none font-bold tracking-tight sm:max-w-none sm:text-5xl lg:text-7xl">{slide.title}</h2>
        <Link href={`/products?category=${slide.category}`}
          className="inline-flex items-center gap-2 rounded-md bg-neutral-950 px-4 py-3 text-xs font-semibold text-white sm:text-sm">
          Shop {slide.category.toLowerCase()} <ArrowRight size={16} />
        </Link>
      </div>
      <div className="absolute right-4 bottom-4 flex gap-2 sm:contents">
        {[ChevronLeft, ChevronRight].map((Icon, i) => (
          <button key={i} aria-label={i ? "Next slide" : "Previous slide"}
            onClick={() => setIndex((index + (i ? 1 : -1) + slides.length) % slides.length)}
            className={`cursor-pointer rounded-full bg-white/85 p-2 hover:bg-white sm:absolute ${i ? "right-4" : "left-4"}`}>
            <Icon size={18} />
          </button>
        ))}
      </div>
      <div className="absolute bottom-5 left-[8%] flex gap-2 sm:left-1/2 sm:-translate-x-1/2">
        {slides.map((item, i) => <button key={item.id} aria-label={item.category} aria-current={index === i}
          onClick={() => setIndex(i)} className="h-2 w-2 cursor-pointer rounded-full bg-black/25 aria-current:w-6 aria-current:bg-black" />)}
      </div>
    </section>
  );
}
