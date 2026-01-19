"use client"

import { useState, useEffect, useCallback } from "react"
import { Button } from "@/components/ui/button"
import { useWeb3 } from "@/components/web3-provider"
import { Wallet, Mail, Phone, Car, LogOut, ExternalLink, ShieldCheck, Hash, MapPin, Clock, Loader2 } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"


export const ProfilePage = () => {
  const { account, userRole, driverProfile, passengerProfile, logout, contract, web3, isLoading } = useWeb3()
  
  const [blockchainHistory, setBlockchainHistory] = useState<any[]>([])
  const [isFetching, setIsFetching] = useState(false)

  // 1. FUNGSI: Mengambil Riwayat dari Blockchain & Detail Profil Lawan
  const fetchRideHistory = useCallback(async () => {
    if (!contract || !account || !web3) return
    setIsFetching(true)

    try {
      const count = await contract.methods.rideCount().call()
      const historyData = []

      // Loop mundur untuk mendapatkan transaksi terbaru dahulu
      for (let i = Number(count); i >= 1; i--) {
        const ride = await contract.methods.rides(i).call()
        
        // Filter: Hanya ambil jika user terlibat dan statusnya 'Finished' (4)
        const isParticipant = ride.passenger.toLowerCase() === account.toLowerCase() || 
                              ride.driver.toLowerCase() === account.toLowerCase()
        
        if (isParticipant && Number(ride.status) === 4) {
          let otherPartyName = "Unknown"
          let otherPartyDetail = ""

          // Jika saya Penumpang, cari info Driver
          if (ride.passenger.toLowerCase() === account.toLowerCase()) {
            const dData = await contract.methods.drivers(ride.driver).call()
            otherPartyName = dData.name
            otherPartyDetail = `${dData.vehicleType} - ${dData.plateNumber}`
          } 
          // Jika saya Driver, cari info Penumpang
          else {
            const pData = await contract.methods.passengers(ride.passenger).call()
            otherPartyName = pData.name
            otherPartyDetail = pData.phoneNumber
          }

          historyData.push({
            ...ride,
            otherPartyName,
            otherPartyDetail
          })
        }
      }
      setBlockchainHistory(historyData)
    } catch (err) {
      console.error("Error fetching history:", err)
    } finally {
      setIsFetching(false)
    }
  }, [contract, account, web3])

  useEffect(() => {
    fetchRideHistory()
  }, [fetchRideHistory])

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
          className="gap-2 w-fit bg-red-500/10 text-red-500 hover:bg-red-500/20 border-red-500/20 rounded-xl h-10 px-4"
        >
          <LogOut className="w-4 h-4" />
          Disconnect Wallet
        </Button>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        {/* Profile Card */}
        <Card className="md:col-span-2 glass border-border/50 rounded-2xl overflow-hidden">
          <CardHeader className="pb-4 border-b border-border/50 bg-primary/5">
            <div className="flex items-center justify-between">
              <CardTitle className="text-xl flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-primary" />
                Identity Details
              </CardTitle>
              <Badge variant={userRole === "driver" ? "default" : "secondary"} className="capitalize px-3 py-1">
                {userRole || "Guest"}
              </Badge>
            </div>
          </CardHeader>
          <CardContent className="pt-6 space-y-6">
            {userRole === "driver" && driverProfile ? (
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1">
                  <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Full Name</p>
                  <p className="font-semibold text-lg">{driverProfile.name}</p>
                </div>
                <div className="space-y-1">
                  <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Vehicle Details</p>
                  <div className="flex items-center gap-2 font-medium">
                    <Car className="w-4 h-4 text-primary" />
                    {driverProfile.vehicleType} — {driverProfile.plateNumber}
                  </div>
                </div>
                <div className="space-y-1">
                  <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Base Fare</p>
                  <p className="font-bold text-secondary">{web3?.utils.fromWei(driverProfile.fare, "ether")} ETH / KM</p>
                </div>
              </div>
            ) : passengerProfile ? (
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1">
                  <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Full Name</p>
                  <p className="font-semibold text-lg">{passengerProfile.name}</p>
                </div>
                <div className="space-y-1">
                  <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Contact Number</p>
                  <div className="flex items-center gap-2 font-medium">
                    <Phone className="w-4 h-4 text-muted-foreground" />
                    {passengerProfile.phoneNumber}
                  </div>
                </div>
                <div className="space-y-1 sm:col-span-2">
                  <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Email Address</p>
                  <div className="flex items-center gap-2 font-medium">
                    <Mail className="w-4 h-4 text-muted-foreground" />
                    {passengerProfile.email}
                  </div>
                </div>
              </div>
            ) : (
              <div className="py-4 text-center text-muted-foreground italic">
                {isLoading ? <Loader2 className="animate-spin mx-auto" /> : "No profile data found on-chain."}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Wallet Address Card */}
        <Card className="glass border-border/50 rounded-2xl overflow-hidden">
          <CardHeader className="pb-4 bg-secondary/5">
            <CardTitle className="text-xs font-bold uppercase tracking-widest text-muted-foreground">
              Connected Wallet
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 pt-4">
            <div className="p-3 rounded-xl bg-background/50 border border-border/50 break-all font-mono text-[10px] leading-relaxed">
              {account}
            </div>
            <Button
              onClick={() => window.open(`https://sepolia.etherscan.io/address/${account}`, "_blank")}
              variant="outline"
              className="w-full gap-2 text-xs rounded-xl h-10"
            >
              <ExternalLink className="w-3 h-3" />
              View on Etherscan
            </Button>
          </CardContent>
        </Card>
      </div>

      {/* Transaction History Section */}
      <Card className="glass border-border/50 rounded-2xl overflow-hidden">
        <CardHeader className="border-b border-border/50 bg-background/30 flex flex-row items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <Hash className="w-5 h-5 text-secondary" />
            Blockchain Ride History
          </CardTitle>
          <Button variant="ghost" size="sm" onClick={fetchRideHistory} disabled={isFetching}>
            {isFetching ? <Loader2 className="w-4 h-4 animate-spin" /> : <Clock className="w-4 h-4" />}
          </Button>
        </CardHeader>
        <CardContent className="pt-6">
          {blockchainHistory.length === 0 ? (
            <div className="text-center py-12 space-y-2 opacity-50">
              <p className="font-medium">No rides recorded yet.</p>
              <p className="text-xs">Completed trips will be pulled from Sepolia automatically.</p>
            </div>
          ) : (
            <div className="space-y-4">
              {blockchainHistory.map((ride, index) => (
                <div
                  key={index}
                  className="p-5 rounded-2xl bg-card border border-border/50 hover:border-primary/30 transition-all group shadow-sm"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="space-y-3 flex-1">
                      <div className="flex items-center gap-2">
                        <MapPin className="w-4 h-4 text-primary" />
                        <span className="font-bold text-sm">{ride.pickup} → {ride.destination}</span>
                        <Badge variant="outline" className="text-[9px] bg-green-500/5 text-green-500 border-green-500/20">
                          FINISHED
                        </Badge>
                      </div>
                      
                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-1">
                          <p className="text-[10px] uppercase font-bold opacity-50 tracking-wider">With</p>
                          <p className="text-sm font-semibold">{ride.otherPartyName}</p>
                          <p className="text-[10px] text-muted-foreground">{ride.otherPartyDetail}</p>
                        </div>
                        <div className="space-y-1">
                          <p className="text-[10px] uppercase font-bold opacity-50 tracking-wider">Fare Paid</p>
                          <p className="text-sm font-bold text-secondary">
                            {web3?.utils.fromWei(ride.price, "ether")} ETH
                          </p>
                        </div>
                      </div>
                    </div>
                    
                    <div className="flex sm:flex-col gap-2">
                      <Button
                        onClick={() => window.open(`https://sepolia.etherscan.io/address/${process.env.NEXT_PUBLIC_CONTRACT_ADDRESS}`, "_blank")}
                        variant="secondary"
                        size="sm"
                        className="gap-2 h-10 px-4 text-xs font-mono rounded-xl border border-border/50"
                      >
                        Ride #{ride.id}
                        <ExternalLink className="w-3 h-3 opacity-50" />
                      </Button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}