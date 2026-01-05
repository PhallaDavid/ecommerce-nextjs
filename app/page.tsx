import Image from "next/image";
import { BannerCarousel } from "@/components/banner-carousel";
import { CategoryCarousel } from "@/components/category-carousel";
import { NewArrivals } from "@/components/new-arrivals";

export default function Home() {
  return (
    <div className="flex flex-col bg-zinc-50 font-sans dark:bg-black">
      <div className="pt-2 sm:pt-4">
        <BannerCarousel />
      </div>
      <div className="py-6 sm:py-8 md:py-12">
        <CategoryCarousel />
      </div>
      <div className="py-6 sm:py-8 md:py-12">
        <NewArrivals />
      </div>
    </div>
  );
}
