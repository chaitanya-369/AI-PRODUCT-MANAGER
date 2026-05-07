"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import {
  LayoutDashboard,
  Factory,
  Moon,
  Library,
  Settings,
} from "lucide-react";

const navigation = [
  { name: "War Room", href: "/war-room", icon: LayoutDashboard },
  { name: "Factory", href: "/factory", icon: Factory },
  { name: "Midnight", href: "/midnight", icon: Moon },
  { name: "Library", href: "/library", icon: Library },
  { name: "Settings", href: "/settings", icon: Settings },
];

export function Sidebar() {
  const pathname = usePathname();

  return (
    <div className="flex h-full w-64 flex-col border-r bg-background">
      <div className="p-6">
        <h2 className="text-lg font-bold tracking-tight">Build Continuity</h2>
        <p className="text-sm text-muted-foreground">Engine</p>
      </div>
      <div className="flex-1 overflow-auto py-2">
        <nav className="grid gap-1 px-4">
          {navigation.map((item) => {
            const isActive = pathname.startsWith(item.href);
            return (
              <Link
                key={item.name}
                href={item.href}
                className={cn(
                  "flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors",
                  isActive
                    ? "bg-secondary text-secondary-foreground"
                    : "text-muted-foreground hover:bg-secondary/50 hover:text-foreground"
                )}
              >
                <item.icon className="h-4 w-4" />
                {item.name}
              </Link>
            );
          })}
        </nav>
      </div>
      <div className="border-t p-4">
        {/* We can add user profile or global status here later */}
        <div className="flex items-center gap-3 px-2 py-2 text-sm text-muted-foreground">
          <div className="h-2 w-2 rounded-full bg-green-500" />
          System Online
        </div>
      </div>
    </div>
  );
}
