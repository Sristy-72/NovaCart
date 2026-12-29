import { Suspense } from "react";
import SearchBar from "./search";
import { ShoppingCart, User } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { APP_NAME } from "@/lib/constants";
import logo from "@/images/logo.svg";
import { ThemeToggle } from "@/components/theme-toggle";

const Header = () => {
  return (
    <header className="w-full border-b border-neutral-200 dark:border-neutral-700">
      <div className="wrapper flex-between flex-wrap gap-3 !py-4 lg:flex-nowrap">
        <div className="flex-start">
          <Link href="/" className="flex-start">
            <Image src={logo} alt={`${APP_NAME} logo`} width={38} preload />
            <span className="font-bold text-lg sm:text-2xl ml-2">
              {APP_NAME}
            </span>
          </Link>
        </div>

        <Suspense fallback={<div className="h-10 w-full lg:max-w-lg" />}>
          <SearchBar />
        </Suspense>
        <div className="sm:space-x-2 flex-center">
          <ThemeToggle />
          <Link
            aria-label="Cart"
            href="/cart"
            className={buttonVariants({ variant: "ghost" })}
          >
            <ShoppingCart /> <span className="hidden sm:inline">Cart</span>
          </Link>

          <Link
            href="/login"
            className={buttonVariants({
              className: "!bg-black !text-white hover:!bg-neutral-800",
            })}
          >
            <User /> Sign-in
          </Link>
        </div>
      </div>
    </header>
  );
};

export default Header;
