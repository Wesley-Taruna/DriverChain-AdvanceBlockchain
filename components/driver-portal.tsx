"use client"

import { useState, useEffect, useCallback } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { useWeb3 } from "@/components/web3-provider"
import { useToast } from "@/hooks/use-toast"
import { DriverStatsCards } from "@/components/driver-stats-cards"
import { AlertCircle, CheckCircle2, Loader2, Navigation, ExternalLink, User } from "lucide-react"

export const DriverPortal = () => {
  const { account, contract, web3, isRegistered } = useWeb3()
  const { toast } = useToast()
  
  const [activeRides, setActiveRides] = useState<any[]>([])
  const [isPending, setIsPending] = useState(false)
  const [isFetching, setIsFetching] = useState(true)
  const [driverStats, setDriverStats] = useState({
    totalRides: 0,
    earnings: "0.00",
    rating: 5.0,
  })

  // 1. FUNGSI: Menarik data pesanan aktif & Detail Penumpang
  const fetchActiveRides = useCallback(async () => {
    if (!contract || !web3 || !account) return
    try {
      setIsFetching(true)
      const total = await contract.methods.rideCount().call()
      const rides = []
      
      for (let i = 1; i <= Number(total); i++) {
        const ride = await contract.methods.rides(i).call()
        
        // Filter: Tampilkan pesanan baru (Status 0) atau yang dikerjakan driver ini
        if (Number(ride.status) === 0 || ride.driver.toLowerCase() === account.toLowerCase()) {
          
          // PENCARIAN SILANG: Ambil Nama Penumpang dari mapping
          const pData = await contract.methods.passengers(ride.passenger).call()
          
          rides.push({ 
            ...ride, 
            passengerName: pData.name // Memperkaya data dengan nama asli
          })
        }
      }
      setActiveRides(rides.reverse())
      
      // Hitung statistik
      const completed = rides.filter(r => Number(r.status) === 4 && r.driver.toLowerCase() === account.toLowerCase())
      const totalEarned = completed.reduce((sum, r) => sum + Number(web3.utils.fromWei(r.price, "ether")), 0)
      
      setDriverStats({
        totalRides: completed.length,
        earnings: totalEarned.toFixed(4),
        rating: 5.0,
      })
    } catch (err) {
      console.error("Fetch rides error:", err)
    } finally {
      setIsFetching(false)
    }
  }, [contract, web3, account])

  useEffect(() => {
    if (isRegistered) fetchActiveRides()
  }, [isRegistered, fetchActiveRides])

  // 2. FUNGSI: Menerima Pesanan
  const handleAcceptRide = async (rideId: string) => {
    if (!contract || !account) return
    setIsPending(true)
    try {
      await contract.methods.acceptRide(rideId).send({ from: account })
      toast({ title: "Ride Accepted!", description: "Transaction confirmed on Sepolia." })
      await fetchActiveRides()
    } catch (err: any) {
      toast({ variant: "destructive", title: "Failed", description: err.message })
    } finally {
      setIsPending(false)
    }
  }

  // 3. FUNGSI: Menyelesaikan Perjalanan
  const handleCompleteRide = async (rideId: string) => {
    if (!contract || !account) return
    setIsPending(true)
    try {
      await contract.methods.completeRide(rideId).send({ from: account })
      toast({ title: "Journey Completed!", description: "Waiting for passenger confirmation." })
      await fetchActiveRides()
    } catch (err: any) {
      toast({ variant: "destructive", description: err.message })
    } finally {
      setIsPending(false)
    }
  }

  if (!account) {
    return (
      <div className="max-w-2xl mx-auto py-10">
        <Card className="glass border-border bg-card/50">
          <CardContent className="pt-6">
            <div className="flex items-start gap-4 text-warning">
              <AlertCircle className="w-5 h-5 mt-0.5 flex-shrink-0" />
              <div>
                <h3 className="font-semibold mb-2 text-foreground">Connect Wallet Required</h3>
                <p className="text-sm text-muted-foreground">Please sign in with Privy to access your driver dashboard.</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-end">
        <div>
          <h2 className="text-3xl font-bold mb-2">Driver Portal</h2>
          <p className="text-muted-foreground">Manage your on-chain rides and earnings</p>
        </div>
        <Button variant="outline" size="sm" onClick={fetchActiveRides} disabled={isFetching}>
          {isFetching ? <Loader2 className="w-4 h-4 animate-spin" /> : "Refresh Offers"}
        </Button>
      </div>

      <DriverStatsCards stats={driverStats} />

      <Card className="glass border-border overflow-hidden">
        <CardHeader className="bg-primary/5 border-b border-border/50">
          <CardTitle className="flex items-center gap-2 text-xl">
            <CheckCircle2 className="w-5 h-5 text-secondary" /> Active Ride Offers
          </CardTitle>
          <CardDescription>Real-time requests from the Sepolia network</CardDescription>
        </CardHeader>
        <CardContent className="pt-6">
          <div className="grid gap-4 md:grid-cols-2">
            {activeRides.length > 0 ? (
              activeRides.map((ride, idx) => (
                <div key={idx} className="p-5 rounded-xl bg-card border border-border/50 hover:border-primary/40 transition-all space-y-4 shadow-sm">
                  <div className="flex justify-between items-start">
                    <div className="space-y-2">
                      <p className="font-bold text-base leading-none">{ride.pickup} → {ride.destination}</p>
                      
                      {/* TAMPILAN NAMA PENUMPANG */}
                      <div className="flex items-center gap-2 text-primary">
                        <User className="w-3 h-3" />
                        <p className="text-xs font-bold uppercase tracking-tight">
                          Passenger: {ride.passengerName || "Loading..."}
                        </p>
                      </div>

                      <p className="text-[10px] text-muted-foreground font-mono">ID: {ride.id}</p>
                    </div>
                    <Badge className="bg-blue-500/10 text-blue-400 border-blue-500/20">
                      {["Requested", "Accepted", "Funded", "Arrived", "Finished"][ride.status]}
                    </Badge>
                  </div>

                  <div className="flex items-center justify-between py-2 border-y border-border/30">
                    <span className="text-sm font-bold text-primary">{web3?.utils.fromWei(ride.price, "ether")} ETH</span>
                    <a 
                      href={`https://sepolia.etherscan.io/address/${process.env.NEXT_PUBLIC_CONTRACT_ADDRESS}`} 
                      target="_blank" 
                      className="text-[10px] text-muted-foreground flex items-center gap-1 hover:text-primary transition-colors"
                    >
                      <ExternalLink className="w-3 h-3" /> Etherscan
                    </a>
                  </div>

                  {Number(ride.status) === 0 && (
                    <Button 
                      className="w-full bg-secondary hover:bg-secondary/90 gap-2 shadow-lg"
                      onClick={() => handleAcceptRide(ride.id)}
                      disabled={isPending}
                    >
                      {isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Navigation className="w-4 h-4" />}
                      Accept Ride
                    </Button>
                  )}

                  {Number(ride.status) === 2 && ride.driver.toLowerCase() === account.toLowerCase() && (
                    <Button 
                      className="w-full bg-green-600 hover:bg-green-700 gap-2 shadow-lg"
                      onClick={() => handleCompleteRide(ride.id)}
                      disabled={isPending}
                    >
                      {isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : "Complete Journey"}
                    </Button>
                  )}
                </div>
              ))
            ) : (
              <div className="col-span-2 py-10 text-center opacity-50 italic">
                {isFetching ? "Loading requests..." : "No active ride offers available at the moment."}
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}