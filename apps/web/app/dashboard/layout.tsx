"use client";

import { Logo } from "@/components/ui/logo";
import { LogoutButton } from "@/components/dashboard/logout-button";
import { ConnectWallet } from "@/components/wallet/connect-wallet";
import { FiHome, FiUsers, FiSettings, FiLogOut, FiCalendar } from "react-icons/fi";
import Link from "next/link";
import { usePathname } from "next/navigation";

const sidebarItems = [
  {
    icon: <FiHome className="w-5 h-5" />,
    label: "Home",
    href: "/dashboard",
  },
  {
    icon: <FiUsers className="w-5 h-5" />,
    label: "Family Tree",
    href: "/dashboard/family-tree",
  },
  {
    icon: <FiCalendar className="w-5 h-5" />,
    label: "Events",
    href: "/dashboard/events",
  },
  {
    icon: <FiSettings className="w-5 h-5" />,
    label: "Settings",
    href: "/dashboard/settings",
  },
];

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-900 via-purple-900 to-indigo-900">
      {/* Sidebar */}
      <aside className="fixed left-0 top-0 h-full w-64 bg-white/10 backdrop-blur-lg border-r border-white/20">
        <div className="p-6">
          <Logo variant="default" className="mb-8" />
          
          <nav className="space-y-2">
            {sidebarItems.map((item) => {
              const isActive = 
                item.href === "/dashboard" 
                  ? pathname === "/dashboard"
                  : pathname.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center px-4 py-3 rounded-lg transition-all duration-300
                    ${isActive 
                      ? "bg-white/20 text-white shadow-lg" 
                      : "text-white/80 hover:text-white hover:bg-white/10"
                    }`}
                >
                  {item.icon}
                  <span className="ml-2">{item.label}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="absolute bottom-0 w-full p-6 space-y-4">
          <ConnectWallet />
          <LogoutButton />
        </div>
      </aside>

      {/* Main content */}
      <main className="pl-64">
        <div className="p-8">
          {children}
        </div>
      </main>
    </div>
  );
}
