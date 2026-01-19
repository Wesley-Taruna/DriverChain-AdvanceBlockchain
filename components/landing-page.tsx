"use client"

import Image from "next/image" // Import Image untuk logo yang lebih profesional
import { Button } from "@/components/ui/button"
import { useWeb3 } from "@/components/web3-provider"
import { Wallet, Car, Users, Shield, Zap, Globe, Loader2 } from "lucide-react"

export const LandingPage = () => {
  // Mengambil state dari Web3Provider yang sudah terhubung ke Privy
  const { account, login, isLoading, isAuthenticated } = useWeb3()

  // Jika sudah terautentikasi, page.tsx akan menangani peralihan view
  if (isAuthenticated && account) return null

  return (
    <div className="min-h-screen bg-gradient-to-b from-background via-background to-slate-900 flex flex-col selection:bg-primary/30">
      {/* Header dengan Logo Placeholder Besar */}
      <header className="glass border-b border-border sticky top-0 z-50">
        <div className="max-w-6xl mx-auto px-8 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="w-10 h-10 rounded-xl overflow-hidden bg-primary/10 flex items-center justify-center border border-primary/20 shadow-inner">
               <Image 
                src="/DriverChain.png" 
                alt="DriverChain Logo" 
                width={40} 
                height={40} 
                className="object-cover"
              />
            </div>
            <h1 className="text-xl font-black bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent italic tracking-tighter">
              DRIVERCHAIN
            </h1>
          </div>
          <div className="hidden md:flex items-center gap-2 px-3 py-1 rounded-full bg-secondary/10 border border-secondary/20">
            <div className="w-2 h-2 rounded-full bg-secondary animate-pulse" />
            <span className="text-[10px] font-bold text-secondary uppercase tracking-widest">Sepolia Live</span>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <main className="flex-1 flex items-center justify-center px-8 py-12 relative overflow-hidden">
        {/* Decorative background elements */}
        <div className="absolute top-1/4 left-1/4 w-64 h-64 bg-primary/10 rounded-full blur-[120px] -z-10" />
        <div className="absolute bottom-1/4 right-1/4 w-64 h-64 bg-secondary/10 rounded-full blur-[120px] -z-10" />

        <div className="max-w-4xl w-full relative z-10">
          <div className="space-y-10 text-center">
            {/* Hero Content */}
            <div className="space-y-6">
              <Badge variant="outline" className="px-4 py-1 border-primary/30 text-primary bg-primary/5 rounded-full text-[10px] font-bold uppercase tracking-[0.2em]">
                Decentralized Ride-Sharing Protocol
              </Badge>
              <h2 className="text-6xl md:text-7xl font-extrabold tracking-tight leading-[1.1]">
                <span className="bg-gradient-to-r from-primary via-secondary to-secondary-accent bg-clip-text text-transparent">
                  The Future of Mobility
                </span>
              </h2>
              <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto leading-relaxed font-medium">
                DriverChain eliminates middlemen using smart contracts. Connect with <strong>Privy</strong> to experience 
                secure, peer-to-peer transportation on the Ethereum Sepolia network.
              </p>
            </div>

            {/* CTA Section - Login Privy */}
            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center mt-12">
              <Button
                onClick={login}
                disabled={isLoading}
                size="lg"
                className="h-16 px-10 gap-3 bg-gradient-to-r from-primary to-secondary hover:shadow-2xl hover:shadow-primary/20 text-primary-foreground font-bold text-lg rounded-2xl transition-all active:scale-95"
              >
                {isLoading ? (
                  <Loader2 className="w-6 h-6 animate-spin" />
                ) : (
                  <Wallet className="w-6 h-6" />
                )}
                {isLoading ? "Authenticating..." : "Connect Wallet"}
              </Button>
            </div>

            {/* Features Grid */}
            <div className="grid md:grid-cols-3 gap-6 my-16">
              <FeatureCard 
                icon={<Shield className="w-8 h-8 text-secondary" />}
                title="Trustless Escrow"
                description="Payments are locked in smart contracts and released only after arrival."
              />
              <FeatureCard 
                icon={<Zap className="w-8 h-8 text-secondary" />}
                title="Instant Settlement"
                description="No weekly payouts. Drivers receive ETH immediately upon trip completion."
              />
              <FeatureCard 
                icon={<Globe className="w-8 h-8 text-secondary" />}
                title="On-Chain Identity"
                description="Your profile is stored on Etherscan, ensuring transparent verification."
              />
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-border/50 py-8 px-8 text-center bg-card/30 backdrop-blur-sm">
        <p className="text-xs font-bold text-muted-foreground uppercase tracking-widest opacity-60">
          DriverChain v1.0 • Powered by Web3 • Secured by Ethereum Sepolia
        </p>
      </footer>
    </div>
  )
}

// Sub-komponen untuk kerapihan kode
const FeatureCard = ({ icon, title, description }: { icon: React.ReactNode, title: string, description: string }) => (
  <div className="glass p-8 rounded-2xl space-y-4 border border-border/50 hover:border-primary/30 transition-colors text-center shadow-lg">
    <div className="flex justify-center">{icon}</div>
    <h3 className="font-bold text-lg tracking-tight">{title}</h3>
    <p className="text-sm text-muted-foreground leading-relaxed">{description}</p>
  </div>
)

const Badge = ({ children, className, variant }: any) => (
  <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 ${className}`}>
    {children}
  </span>
)