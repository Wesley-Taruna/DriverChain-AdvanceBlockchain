"use client"

import Image from "next/image"
import { Button } from "@/components/ui/button"
import { useWeb3 } from "@/components/web3-provider"
import { Car, Users, LogOut } from "lucide-react"

interface RoleSelectionProps {
  // Callback untuk mengirim pilihan role ke page.tsx
  onSelectRole: (role: "driver" | "passenger") => void
}

export const RoleSelectionPage = ({ onSelectRole }: RoleSelectionProps) => {
  const { account, logout } = useWeb3() // Gunakan logout dari Privy via Web3Provider

  if (!account) return null

  return (
    <div className="min-h-screen bg-gradient-to-b from-background via-background to-slate-900 flex flex-col">
      {/* Header */}
      <header className="glass border-b border-border sticky top-0 z-50">
        <div className="max-w-6xl mx-auto px-8 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            {/* Logo Placeholder Besar sesuai revisi sebelumnya */}
            <div className="w-12 h-12 rounded-xl overflow-hidden bg-primary/10 flex items-center justify-center border border-primary/20">
               <Image 
                src="/DriverChain.png" 
                alt="DriverChain Logo" 
                width={48} 
                height={48} 
                className="object-cover w-full h-full"
              />
            </div>
            <h1 className="text-xl font-bold bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
              DriverChain
            </h1>
          </div>
          <div className="flex items-center gap-4">
            <div className="hidden md:block px-3 py-1.5 rounded-full bg-accent/10 border border-accent/20 text-[10px] font-mono text-muted-foreground">
              {account.substring(0, 6)}...{account.substring(account.length - 4)}
            </div>
            <Button onClick={logout} variant="ghost" size="sm" className="gap-2 text-muted-foreground hover:text-red-400 transition-colors">
              <LogOut className="w-4 h-4" />
              Disconnect
            </Button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 flex items-center justify-center px-8 py-12">
        <div className="max-w-4xl w-full">
          <div className="space-y-10 text-center">
            <div className="space-y-4">
              <h2 className="text-4xl md:text-6xl font-extrabold tracking-tight">Choose Your Role</h2>
              <p className="text-lg text-muted-foreground max-w-xl mx-auto">
                Select how you want to interact with the DriverChain network. This action will be recorded on the blockchain.
              </p>
            </div>

            {/* Role Cards */}
            <div className="grid md:grid-cols-2 gap-8 my-12">
              {/* Driver Card */}
              <button
                onClick={() => onSelectRole("driver")}
                className="glass p-10 rounded-2xl space-y-8 hover:border-primary/50 transition-all border border-border/50 hover:shadow-2xl hover:shadow-primary/10 cursor-pointer group text-center"
              >
                <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-primary to-secondary flex items-center justify-center mx-auto group-hover:scale-110 transition-transform shadow-lg shadow-primary/20">
                  <Car className="w-10 h-10 text-primary-foreground" />
                </div>
                <div className="space-y-3">
                  <h3 className="text-3xl font-bold">Become a Driver</h3>
                  <p className="text-muted-foreground leading-relaxed">
                    Earn ETH by providing rides. You will have access to the Driver Portal and live marketplace.
                  </p>
                </div>
                <div className="pt-6 border-t border-border/50 text-left">
                  <p className="text-xs font-bold text-primary uppercase tracking-widest mb-4">Required Information:</p>
                  <ul className="grid grid-cols-1 gap-3 text-sm text-muted-foreground">
                    <li className="flex items-center gap-2">✓ Full Name & Country ID</li>
                    <li className="flex items-center gap-2">✓ License Plate Number</li>
                    <li className="flex items-center gap-2">✓ Vehicle Type (Sedan, SUV, etc)</li>
                    <li className="flex items-center gap-2">✓ Fare per KM (ETH)</li>
                  </ul>
                </div>
              </button>

              {/* Passenger Card */}
              <button
                onClick={() => onSelectRole("passenger")}
                className="glass p-10 rounded-2xl space-y-8 hover:border-secondary transition-all border border-border/50 hover:shadow-2xl hover:shadow-secondary/10 cursor-pointer group text-center"
              >
                <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-secondary to-accent flex items-center justify-center mx-auto group-hover:scale-110 transition-transform shadow-lg shadow-secondary/20">
                  <Users className="w-10 h-10 text-primary-foreground" />
                </div>
                <div className="space-y-3">
                  <h3 className="text-3xl font-bold">Join as Passenger</h3>
                  <p className="text-muted-foreground leading-relaxed">
                    Request decentralized rides securely. Verify drivers and track your trips on Etherscan.
                  </p>
                </div>
                <div className="pt-6 border-t border-border/50 text-left">
                  <p className="text-xs font-bold text-secondary uppercase tracking-widest mb-4">Required Information:</p>
                  <ul className="grid grid-cols-1 gap-3 text-sm text-muted-foreground">
                    <li className="flex items-center gap-2">✓ Full Name & Country ID</li>
                    <li className="flex items-center gap-2">✓ Phone Number</li>
                    <li className="flex items-center gap-2">✓ Email Address</li>
                  </ul>
                </div>
              </button>
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}