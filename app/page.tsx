import Image from "next/image";
import { BannerCarousel } from "@/components/banner-carousel";

export default function Home() {
  return (
    <div className="flex items-center justify-center bg-zinc-50 font-sans dark:bg-black">
      <div className="pt-4" >
        <BannerCarousel />
      </div>
    </div>
  );
}
