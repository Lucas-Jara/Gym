"use client"

import { menuItems } from "@/lib/utils"
import Link from "next/link"
import { usePathname } from "next/navigation";


export const Navbar = () => {
  const pathname = usePathname();

    return (
        <ul className="hidden gap-4 lg:flex mr-4">
            {menuItems.map((item) => (
                <li key={item.title}>
                    <Link
                        href={item.url}
                        className={`flex items-center gap-3 px-3 py-2 rounded-lg transition-colors ${pathname === item.url
                            ? "bg-accent text-primary font-medium"
                            : "hover:bg-accent"
                            }`
                        }
                    >
                        {item.title}
                    </Link>
                </li>
            ))}
        </ul>
    )
}
