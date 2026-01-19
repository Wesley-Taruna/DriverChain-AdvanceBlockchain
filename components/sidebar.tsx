"use client"

import { Car, Users, UserCircle, ShieldCheck } from "lucide-react" // Tambah ShieldCheck untuk kesan Web3
import { Button } from "@/components/ui/button"
import { useWeb3 } from "@/components/web3-provider"

type TabId = "driverchain" | "profile" | "driver-portal"

interface SidebarProps {
  activeTab: TabId
  onTabChange: (tab: TabId) => void
}

export const Sidebar = ({ activeTab, onTabChange }: SidebarProps) => {
  // Gunakan userRole dan isRegistered dari Blockchain melalui Web3Provider
  const { userRole, isRegistered } = useWeb3()

  const getTabs = () => {
    // 2. Berikan tipe eksplisit pada array baseTabs agar 'driver-portal' diizinkan
    const baseTabs: { id: TabId; label: string; icon: any }[] = [
      { id: "driverchain", label: "DriverChain Ride", icon: Car },
      { id: "profile", label: "My Profile", icon: UserCircle },
    ]

    // Tampilkan Driver Portal HANYA jika sudah terdaftar sebagai driver di blockchain
    if (userRole === "driver" && isRegistered) {
      baseTabs.splice(1, 0, { 
        id: "driver-portal" as const, 
        label: "Driver Portal", 
        icon: Users 
      })
    }

    return baseTabs
  }

  const tabs = getTabs()

  return (
    <aside className="glass border-r border-border w-64 flex flex-col bg-card/30">
      <div className="p-6 border-b border-border">
        <div className="flex items-center gap-2 mb-1">
          <ShieldCheck className="w-4 h-4 text-primary" />
          <h2 className="text-xs font-bold text-muted-foreground uppercase tracking-widest">
            Main Menu
          </h2>
        </div>
      </div>

      <nav className="flex-1 p-4 space-y-2">
        {tabs.map((tab) => {
          const Icon = tab.icon
          const isActive = activeTab === tab.id
          return (
            <Button
              key={tab.id}
              onClick={() => onTabChange(tab.id)}
              className={`w-full justify-start gap-3 transition-all duration-200 ${
                isActive 
                  ? "bg-primary text-primary-foreground shadow-lg shadow-primary/20" 
                  : "text-foreground hover:bg-primary/10 hover:text-primary"
              }`}
              variant={isActive ? "default" : "ghost"}
            >
              <Icon className="w-5 h-5" />
              <span className="font-medium text-sm">{tab.label}</span>
            </Button>
          )
        })}
      </nav>

      <div className="p-4 border-t border-border bg-background/50">
        <div className="flex flex-col gap-1">
          <p className="text-[10px] font-bold text-primary uppercase">DriverChain Node</p>
          <p className="text-[10px] text-muted-foreground">Connected to Sepolia</p>
        </div>
      </div>
    </aside>
  )
}