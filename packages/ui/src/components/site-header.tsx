import Link from "next/link";
import { LogoMark } from "@openalley/ui/components/logo-mark";
import { WalletButton } from "@openalley/ui/components/web3/wallet-button";

const navItems = [
  { href: "/marketplace", label: "Marketplace" },
  { href: "/publish", label: "Publish" },
  { href: "/dashboard", label: "Dashboard" },
  { href: "/developer", label: "Developer" },
  { href: "/#docs", label: "Docs" }
];

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-line/80 bg-paper/90 backdrop-blur">
      <div className="mx-auto flex h-20 max-w-[96rem] items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link href="/" className="focus-ring rounded-md">
          <LogoMark />
        </Link>
        <nav className="hidden items-center gap-8 text-sm font-medium text-slate-700 md:flex">
          {navItems.map((item) => (
            <Link key={item.href} href={item.href} className="rounded-md transition hover:text-moss focus-ring">
              {item.label}
            </Link>
          ))}
        </nav>
        <WalletButton />
      </div>
    </header>
  );
}
