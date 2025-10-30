"use client"

import { LayoutGrid, Palette, Plug, Target, LogOut, User } from "lucide-react"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { useEffect, useState } from "react"
import { createClient } from "@/lib/supabase/client"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { useGlobalLoading } from "@/components/global-loading-provider"

const menuItems = [
  { icon: LayoutGrid, label: "Workspace", href: "/" },
  { icon: Target, label: "Initiatives", href: "/initiatives" },
  { icon: Palette, label: "Canvas", href: "/canvas" },
  { icon: Plug, label: "Connectors", href: "/connectors" },
]

export function Sidebar() {
  const pathname = usePathname()
  const router = useRouter()
  const [userEmail, setUserEmail] = useState<string | null>(null)
  const { setLoading } = useGlobalLoading()

  useEffect(() => {
    const fetchUser = async () => {
      const supabase = createClient()
      const {
        data: { user },
      } = await supabase.auth.getUser()
      setUserEmail(user?.email || null)
    }
    fetchUser()
  }, [])

  const handleLogout = async () => {
    try {
      // Show loader immediately
      setLoading(true)

      const supabase = createClient()
      const { error } = await supabase.auth.signOut()

      if (error) {
        throw error
      }

      // Clear user state
      setUserEmail(null)

      // Small delay to ensure loader is visible
      await new Promise((resolve) => setTimeout(resolve, 300))

      // Navigate to login
      router.push("/login")
      router.refresh()
    } catch (error) {
      console.error("Error logging out:", error)
      setLoading(false)
      
      // Still try to navigate to login even if logout fails
      // This handles cases where the session might be invalid
      setTimeout(() => {
        router.push("/login")
        router.refresh()
      }, 1000)
    }
  }

  const getUserInitials = (email: string | null) => {
    if (!email) return "U"
    return email.charAt(0).toUpperCase()
  }

  return (
    <>
      {/* Remove local loading indicator */}
      {/* <VelinLoader show={isLoggingOut} /> */}

      <aside className="fixed left-0 top-0 h-screen w-60 bg-gradient-to-b from-[#1E2A44] to-[#0D0D0D] border-r border-[#D4AF37]/30 p-6 z-50 flex flex-col">
        <div className="mb-10">
          <h1 className="text-2xl font-bold text-[#D4AF37] tracking-tight">Velin</h1>
          <p className="text-xs text-[#C0C0C0] uppercase tracking-wider mt-1">Budget Workspace</p>
        </div>

        <nav className="space-y-2 flex-1">
          {menuItems.map((item) => {
            const Icon = item.icon
            const isActive = pathname === item.href

            return (
              <Link
                key={item.label}
                href={item.href}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200 ${
                  isActive
                    ? "bg-[#D4AF37]/20 text-[#D4AF37]"
                    : "text-[#C0C0C0] hover:bg-[#1E2A44]/50 hover:text-[#F5F5F5]"
                }`}
              >
                <Icon className="w-5 h-5" />
                <span className="text-sm font-medium">{item.label}</span>
              </Link>
            )
          })}
        </nav>

        {userEmail ? (
          <div className="mt-auto pt-4 border-t border-[#D4AF37]/30">
            <DropdownMenu>
              <DropdownMenuTrigger className="w-full flex items-center gap-3 px-4 py-3 rounded-lg text-[#C0C0C0] hover:bg-[#1E2A44]/50 hover:text-[#F5F5F5] transition-all duration-200 focus:outline-none">
                <Avatar className="h-8 w-8 bg-[#D4AF37]/20 border border-[#D4AF37]/30">
                  <AvatarFallback className="text-[#D4AF37] text-sm font-medium">
                    {getUserInitials(userEmail)}
                  </AvatarFallback>
                </Avatar>
                <div className="flex-1 text-left overflow-hidden">
                  <p className="text-sm font-medium truncate">{userEmail}</p>
                </div>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56 bg-[#1A1A1A] border border-[#2A2A2A]">
                <DropdownMenuLabel className="text-[#D4AF37]">My Account</DropdownMenuLabel>
                <DropdownMenuSeparator className="bg-[#2A2A2A]" />
                <DropdownMenuItem className="text-[#F5F5F5] focus:bg-[#2A2A2A] focus:text-[#F5F5F5] cursor-pointer">
                  <User className="mr-2 h-4 w-4" />
                  Profile
                </DropdownMenuItem>
                <DropdownMenuSeparator className="bg-[#2A2A2A]" />
                <DropdownMenuItem
                  onClick={handleLogout}
                  className="text-[#F5F5F5] focus:bg-[#2A2A2A] focus:text-red-400 cursor-pointer"
                >
                  <LogOut className="mr-2 h-4 w-4" />
                  Log out
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        ) : (
          <div className="mt-auto pt-4 border-t border-[#D4AF37]/30">
            <Link
              href="/login"
              className="w-full flex items-center gap-3 px-4 py-3 rounded-lg text-[#C0C0C0] hover:bg-[#1E2A44]/50 hover:text-[#F5F5F5] transition-all duration-200"
            >
              <User className="w-5 h-5" />
              <span className="text-sm font-medium">Sign In</span>
            </Link>
          </div>
        )}
      </aside>
    </>
  )
}
