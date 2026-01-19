"use client"

import Image from "next/image" // Import Image untuk logo yang konsisten
import { Button } from "@/components/ui/button"
import { useWeb3 } from "@/components/web3-provider"
import { Wallet, LogOut, Car, LayoutDashboard, ShieldCheck } from "lucide-react"

interface HeaderProps {
  onBecomeDriverClick?: () => void
  showBecomeDriver?: boolean
  showDriverPortal?: boolean
  onDriverPortalClick?: () => void
}

export const Header = ({
  onBecomeDriverClick,
  showBecomeDriver,
  showDriverPortal,
  onDriverPortalClick,
}: HeaderProps) => {
  // Mengambil state dan fungsi logout Privy dari Web3Provider
  const { account, login, logout, isLoading, isAuthenticated } = useWeb3()

  return (
    <header className="glass border-b border-border sticky top-0 z-50 bg-background/50 backdrop-blur-md">
      <div className="px-8 py-3 flex items-center justify-between">
        {/* Section: Logo & Brand */}
        <div className="flex items-center gap-4">
          <div className="w-10 h-10 rounded-xl overflow-hidden bg-primary/10 flex items-center justify-center border border-primary/20">
            <Image 
              src="/DriverChain.png" 
              alt="DriverChain Logo" 
              width={40} 
              height={40} 
              className="object-cover"
            />
          </div>
          <h1 className="hidden md:block text-xl font-black bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent italic tracking-tighter">
            DRIVERCHAIN
          </h1>
        </div>

        {/* Section: Network Badge */}
        <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-full bg-accent/5 border border-accent/20">
          <ShieldCheck className="w-3 h-3 text-accent" />
          <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">
            Sepolia Testnet
          </span>
        </div>

        {/* Section: Actions & Wallet Info */}
        <div className="flex items-center gap-3">
          {isAuthenticated && account ? (
            <>
              {/* Tombol Khusus Penumpang untuk Daftar Jadi Driver */}
              {showBecomeDriver && (
                <Button
                  onClick={onBecomeDriverClick}
                  variant="outline"
                  size="sm"
                  className="hidden lg:flex gap-2 border-secondary/30 text-secondary hover:bg-secondary/10"
                >
                  <Car className="w-4 h-4" />
                  Become a Driver
                </Button>
              )}

              {/* Tombol Akses Cepat Driver ke Portal Pesanan */}
              {showDriverPortal && (
                <Button
                  onClick={onDriverPortalClick}
                  variant="outline"
                  size="sm"
                  className="hidden lg:flex gap-2 border-primary/30 text-primary hover:bg-primary/10"
                >
                  <LayoutDashboard className="w-4 h-4" />
                  Driver Portal
                </Button>
              )}

              {/* Wallet Address Display */}
              <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-card border border-border/50 shadow-inner">
                <Wallet className="w-4 h-4 text-secondary" />
                <code className="text-[11px] font-mono font-bold opacity-80">
                  {account.substring(0, 6)}...{account.substring(account.length - 4)}
                </code>
              </div>

              {/* Logout Button (Privy) */}
              <Button 
                onClick={logout} 
                variant="ghost" 
                size="sm" 
                className="p-2 text-muted-foreground hover:text-red-400 hover:bg-red-400/10 transition-colors"
              >
                <LogOut className="w-4 h-4" />
              </Button>
            </>
          ) : (
            /* Login Trigger */
            <Button 
              onClick={login} 
              disabled={isLoading} 
              className="gap-2 bg-gradient-to-r from-primary to-secondary hover:opacity-90 font-bold shadow-lg shadow-primary/20 rounded-xl"
            >
              {isLoading ? (
                <span className="flex items-center gap-2 animate-pulse">
                  <div className="w-4 h-4 rounded-full border-2 border-background border-t-transparent animate-spin" />
                  Connecting...
                </span>
              ) : (
                <>
                  <Wallet className="w-4 h-4" />
                  Connect Wallet
                </>
              )}
            </Button>
          )}
        </div>
      </div>
    </header>
  )
}