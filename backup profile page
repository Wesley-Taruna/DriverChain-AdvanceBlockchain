"use client"

import { Button } from "@/components/ui/button"
import { useWeb3 } from "@/components/web3-provider"
import { useTransactions } from "@/components/transaction-state" // Mengambil data riwayat riil
import { Wallet, Mail, Phone, Car, LogOut, ExternalLink, ShieldCheck, Hash } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"

export const ProfilePage = () => {
  // Integrasi dengan status blockchain dan fungsi logout Privy
  const { account, userRole, driverProfile, passengerProfile, logout } = useWeb3()
  const { transactions } = useTransactions()

  const getEtherscanLink = (hash: string) => {
    return `https://sepolia.etherscan.io/tx/${hash}`
  }

  const formatDate = (timestamp: number) => {
    return new Date(timestamp).toLocaleString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    })
  }

  return (
    <div className="max-w-4xl mx-auto space-y-8 pb-12">
      {/* Header Section */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">User Settings</h2>
          <p className="text-muted-foreground">Manage your decentralized identity and view activity.</p>
        </div>
        <Button 
          onClick={logout} 
          variant="destructive" 
          size="sm" 
          className="gap-2 w-fit bg-red-500/10 text-red-500 hover:bg-red-500/20 border-red-500/20"
        >
          <LogOut className="w-4 h-4" />
          Disconnect Wallet
        </Button>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        {/* Profile Card */}
        <Card className="md:col-span-2 glass border-border/50">
          <CardHeader className="pb-4 border-b border-border/50">
            <div className="flex items-center justify-between">
              <CardTitle className="text-xl flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-primary" />
                Identity Details
              </CardTitle>
              <Badge variant={userRole === "driver" ? "default" : "secondary"} className="capitalize">
                {userRole}
              </Badge>
            </div>
          </CardHeader>
          <CardContent className="pt-6 space-y-6">
            {userRole === "driver" && driverProfile ? (
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1">
                  <p className="text-xs font-bold text-muted-foreground uppercase">Full Name</p>
                  <p className="font-semibold text-lg">{driverProfile.name}</p>
                </div>
                {/* <div className="space-y-1">
                  <p className="text-xs font-bold text-muted-foreground uppercase">Country ID</p>
                  <p className="font-medium">{driverProfile.countryId}</p>
                </div> */}
                <div className="space-y-1">
                  <p className="text-xs font-bold text-muted-foreground uppercase">Vehicle Details</p>
                  <div className="flex items-center gap-2 font-medium">
                    <Car className="w-4 h-4 text-primary" />
                    {driverProfile.vehicleType} — {driverProfile.plateNumber}
                  </div>
                </div>
                <div className="space-y-1">
                  <p className="text-xs font-bold text-muted-foreground uppercase">Base Fare</p>
                  <p className="font-bold text-secondary">{driverProfile.fare} ETH / KM</p>
                </div>
              </div>
            ) : passengerProfile ? (
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1">
                  <p className="text-xs font-bold text-muted-foreground uppercase">Full Name</p>
                  <p className="font-semibold text-lg">{passengerProfile.name}</p>
                </div>
                <div className="space-y-1">
                  <p className="text-xs font-bold text-muted-foreground uppercase">Contact Number</p>
                  <div className="flex items-center gap-2 font-medium">
                    <Phone className="w-4 h-4 text-muted-foreground" />
                    {passengerProfile.phoneNumber}
                  </div>
                </div>
                <div className="space-y-1 sm:col-span-2">
                  <p className="text-xs font-bold text-muted-foreground uppercase">Email Address</p>
                  <div className="flex items-center gap-2 font-medium">
                    <Mail className="w-4 h-4 text-muted-foreground" />
                    {passengerProfile.email}
                  </div>
                </div>
              </div>
            ) : (
              <div className="py-4 text-center text-muted-foreground italic">
                No profile data found on-chain.
              </div>
            )}
          </CardContent>
        </Card>

        {/* Wallet Address Card */}
        <Card className="glass border-border/50">
          <CardHeader className="pb-4">
            <CardTitle className="text-sm font-bold uppercase tracking-wider text-muted-foreground">
              Connected Wallet
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="p-3 rounded-lg bg-background/50 border border-border/50 break-all font-mono text-[10px] leading-relaxed">
              {account}
            </div>
            <Button
              onClick={() => window.open(`https://sepolia.etherscan.io/address/${account}`, "_blank")}
              variant="outline"
              className="w-full gap-2 text-xs"
            >
              <ExternalLink className="w-3 h-3" />
              View Address on Etherscan
            </Button>
          </CardContent>
        </Card>
      </div>

      {/* Transaction History Section */}
      <Card className="glass border-border/50">
        <CardHeader className="border-b border-border/50">
          <CardTitle className="flex items-center gap-2">
            <Hash className="w-5 h-5 text-secondary" />
            Transaction History
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-6">
          {transactions.length === 0 ? (
            <div className="text-center py-12 space-y-2">
              <p className="text-muted-foreground font-medium">No activity recorded yet.</p>
              <p className="text-xs text-muted-foreground/60">Your interactions with the network will appear here.</p>
            </div>
          ) : (
            <div className="space-y-4">
              {transactions.map((tx, index) => (
                <div
                  key={index}
                  className="flex flex-col sm:flex-row sm:items-center justify-between p-4 rounded-xl bg-card border border-border/50 hover:border-secondary/40 transition-all gap-4"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-sm capitalize">{tx.type.replace(/_/g, " ")}</span>
                      <Badge variant="outline" className="text-[10px] h-5 bg-green-500/5 text-green-400 border-green-500/20">
                        Confirmed
                      </Badge>
                    </div>
                    <p className="text-xs text-muted-foreground">{formatDate(tx.timestamp)}</p>
                  </div>
                  
                  {tx.hash && (
                    <Button
                      onClick={() => window.open(getEtherscanLink(tx.hash!), "_blank")}
                      variant="secondary"
                      size="sm"
                      className="gap-2 h-9 px-4 text-xs font-mono bg-secondary/10 hover:bg-secondary/20 text-secondary border border-secondary/20"
                    >
                      {tx.hash.substring(0, 8)}...{tx.hash.substring(tx.hash.length - 4)}
                      <ExternalLink className="w-3 h-3" />
                    </Button>
                  )}
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}