import { ShoppingCart, User } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { Button, buttonVariants } from "@/components/ui/button";
import { APP_NAME } from "@/lib/constants";
import logo from "@/images/logo.svg";
import { ThemeToggle } from "@/components/theme-toggle";

const Header = () => {
  return (
    <header className="w-full border-b border-neutral-200 dark:border-neutral-700">
      <div className="wrapper flex-between">
        <div className="flex-start">
          <Link href="/" className="flex-start">
            <Image src={logo} alt={`${APP_NAME} logo`} width={48} preload />
            <span className="hidden lg:block font-bold text-2xl ml-3">
              {APP_NAME}
            </span>
          </Link>
        </div>

        <div className="space-x-2 flex-center">
          <ThemeToggle />
          <Link href="/cart" className={buttonVariants({ variant: "ghost" })}>
            <ShoppingCart /> Cart
          </Link>

          <Link
            href="/sign-in"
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
