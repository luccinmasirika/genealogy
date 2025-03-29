import Image from 'next/image';
import { cn } from "@/lib/utils";

interface LogoProps {
  variant?: 'default' | 'small';
  className?: string;
}

export function Logo({ variant = 'default', className }: LogoProps) {
  const size = variant === 'default' ? 48 : 32;
  
  return (
    <div className={cn("relative flex items-center gap-2", className)}>
      <Image
        src="/logos/logo.svg"
        alt="Genealogy Logo"
        width={size}
        height={size}
        className="animate-pulse-slow transition-all duration-300"
      />
      {variant === 'default' && (
        <span className="text-2xl font-bold bg-gradient-to-r from-white to-white/60 bg-clip-text text-transparent">
          Genealogy
        </span>
      )}
    </div>
  );
}
