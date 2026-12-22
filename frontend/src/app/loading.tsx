import Image from "next/image";
import LoadingSpinner from "@/images/loader.gif";
export default function Loading() {
  return (
    <div className="flex flex-1 items-center justify-center">
      <Image
        src={LoadingSpinner}
        alt="Loading NovaCart"
        width={80}
        height={80}
        unoptimized
      />
    </div>
  );
}
