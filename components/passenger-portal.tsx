"use client"

import { useState, useEffect, useCallback } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { useWeb3 } from "@/components/web3-provider"
import { useRideState } from "@/components/ride-state-manager"
import { useToast } from "@/hooks/use-toast"
import { PassengerRequestForm } from "@/components/passenger-request-form"
import { MapPin, DollarSign, Loader2, RefreshCcw, CheckCircle2, XCircle, CarFront, UserCheck } from "lucide-react"

export const PassengerPortal = () => {
  const { account, contract, web3 } = useWeb3()
  const { fundRide, confirmArrival, cancelRide, isLoading } = useRideState()
  const { toast } = useToast()
  
  const [activeRide, setActiveRide] = useState<any>(null)
  const [history, setHistory] = useState<any[]>([])
  const [isFetching, setIsFetching] = useState(false)

  // 1. FUNGSI: Mengambil data perjalanan & Detail Driver
  const fetchMyRides = useCallback(async () => {
    if (!contract || !account || !web3) return
    const isAutoRefresh = activeRide !== null
    if (!isAutoRefresh) setIsFetching(true)

    try {
      const count = await contract.methods.rideCount().call()
      const myRides = []
      let currentActive = null

      for (let i = Number(count); i >= 1; i--) {
        const ride = await contract.methods.rides(i).call()
        if (ride.passenger.toLowerCase() === account.toLowerCase()) {
          if (Number(ride.status) < 4) {
            let enrichedRide = { ...ride }

            // PENCARIAN SILANG: Ambil data Driver jika sudah Accepted (Status > 0)
            if (ride.driver !== "0x0000000000000000000000000000000000000000") {
              const dData = await contract.methods.drivers(ride.driver).call()
              enrichedRide.driverName = dData.name
              enrichedRide.plateNumber = dData.plateNumber
              enrichedRide.vehicleType = dData.vehicleType
            }
            
            currentActive = enrichedRide
          } else {
            myRides.push(ride)
          }
        }
      }
      setActiveRide(currentActive)
      setHistory(myRides)
    } catch (err) {
      console.error("Fetch error:", err)
    } finally {
      if (!isAutoRefresh) setIsFetching(false)
    }
  }, [contract, account, web3, activeRide])

  useEffect(() => {
    fetchMyRides()
    if (activeRide) {
      const interval = setInterval(fetchMyRides, 3000)
      return () => clearInterval(interval)
    }
  }, [activeRide, fetchMyRides])

  const handlePayment = async () => {
    if (!activeRide) return
    try {
      await fundRide(activeRide.id, activeRide.price)
      toast({ title: "Escrow Funded", description: "Dana Anda telah dikunci di Smart Contract." })
    } catch (err: any) {
      toast({ variant: "destructive", title: "Error", description: err.message })
    }
  }

  const handleConfirm = async () => {
    if (!activeRide) return
    try {
      await confirmArrival(activeRide.id)
      toast({ title: "Success", description: "Trip Finished & Payment Released!" })
    } catch (err: any) {
      toast({ variant: "destructive", title: "Error", description: err.message })
    }
  }

  const handleCancel = async () => {
    if (!activeRide) return
    try {
      await cancelRide(activeRide.id)
      toast({ title: "Cancelled", description: "Pesanan dibatalkan & ETH dikembalikan." })
    } catch (err: any) {
      toast({ variant: "destructive", title: "Cancel Failed", description: err.message })
    }
  }

  if (!account) return <div className="text-center p-10 font-mono">Connect Wallet First</div>

  return (
    <div className="space-y-8 pb-10">
      <div className="flex justify-between items-end">
        <div>
          <h2 className="text-3xl font-extrabold tracking-tight">Passenger Portal</h2>
          <p className="text-muted-foreground">Manage your decentralized trips.</p>
        </div>
        <Button variant="outline" size="sm" onClick={fetchMyRides} disabled={isFetching} className="rounded-xl">
          {isFetching ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <RefreshCcw className="w-4 h-4 mr-2" />}
          Sync Now
        </Button>
      </div>

      <div className="grid gap-8 lg:grid-cols-2">
        <Card className="glass border-border/50 shadow-xl rounded-2xl">
          <CardHeader>
            <CardTitle>Request Ride</CardTitle>
            <CardDescription>Create Order on Sepolia</CardDescription>
          </CardHeader>
          <CardContent>
            <PassengerRequestForm />
          </CardContent>
        </Card>

        <Card className="glass border-border/50 shadow-xl bg-gradient-to-br from-card to-secondary/5 rounded-2xl">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              Current Journey
              {activeRide && (
                <Badge className={Number(activeRide.status) === 3 ? "bg-green-500 animate-pulse" : "bg-blue-500"}>
                  {["Searching", "Accepted", "Funded", "Arrived", "Finished"][activeRide.status]}
                </Badge>
              )}
            </CardTitle>
          </CardHeader>
          <CardContent>
            {activeRide ? (
              <div className="space-y-6">
                <div className="p-4 bg-background/50 rounded-xl border border-border/50">
                  <div className="flex items-center gap-3 mb-2">
                    <MapPin className="text-primary w-5 h-5" />
                    <span className="font-bold">{activeRide.pickup} → {activeRide.destination}</span>
                  </div>
                  <div className="flex items-center gap-3 text-sm text-muted-foreground">
                    <DollarSign className="text-secondary w-4 h-4" />
                    <span>{web3?.utils.fromWei(activeRide.price, "ether")} ETH</span>
                  </div>
                </div>

                {/* TAMPILAN INFORMASI DRIVER */}
                {activeRide.driverName && (
                  <div className="p-4 bg-primary/5 rounded-xl border border-primary/20 space-y-3 animate-in fade-in duration-500">
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-primary/10 rounded-full">
                        <UserCheck className="w-4 h-4 text-primary" />
                      </div>
                      <div>
                        <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Driver Assigned</p>
                        <p className="text-sm font-bold">{activeRide.driverName}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-secondary/10 rounded-full">
                        <CarFront className="w-4 h-4 text-secondary" />
                      </div>
                      <div>
                        <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Vehicle Info</p>
                        <p className="text-sm font-semibold">{activeRide.vehicleType} — <span className="text-primary">{activeRide.plateNumber}</span></p>
                      </div>
                    </div>
                  </div>
                )}

                {Number(activeRide.status) < 2 && (
                  <Button 
                    variant="outline" 
                    onClick={handleCancel}
                    disabled={isLoading}
                    className="w-full text-red-500 border-red-500/20 hover:bg-red-500/10 gap-2 rounded-xl h-12"
                  >
                    {isLoading ? <Loader2 className="animate-spin w-4 h-4" /> : <XCircle className="w-4 h-4" />}
                    Cancel Ride & Refund ETH
                  </Button>
                )}

                {Number(activeRide.status) === 0 && (
                  <div className="text-center py-4 text-sm text-muted-foreground animate-pulse flex items-center justify-center gap-2">
                    <RefreshCcw className="w-4 h-4 animate-spin" /> Looking for drivers...
                  </div>
                )}

                {Number(activeRide.status) === 1 && (
                  <Button onClick={handlePayment} disabled={isLoading} className="w-full h-12 bg-yellow-600 hover:bg-yellow-700 rounded-xl shadow-lg">
                    {isLoading ? <Loader2 className="animate-spin mr-2" /> : "💸 Pay to Escrow (Lock ETH)"}
                  </Button>
                )}

                {Number(activeRide.status) === 2 && (
                  <div className="p-6 bg-blue-500/10 border border-blue-500/20 rounded-xl text-center space-y-3">
                    <Loader2 className="w-10 h-10 text-blue-400 animate-spin mx-auto" />
                    <p className="font-bold text-blue-400">Enjoy your ride!</p>
                    <p className="text-xs text-muted-foreground">Funds are secured in the contract.</p>
                  </div>
                )}

                {Number(activeRide.status) === 3 && (
                  <div className="space-y-4 animate-in fade-in slide-in-from-bottom-4">
                    <div className="flex items-center justify-center gap-2 text-green-500 font-bold">
                      <CheckCircle2 /> Driver has reached Destination!
                    </div>
                    <Button onClick={handleConfirm} disabled={isLoading} className="w-full h-14 text-lg bg-green-600 hover:bg-green-700 shadow-green-500/20 shadow-xl rounded-xl">
                      {isLoading ? <Loader2 className="animate-spin mr-2" /> : "✅ Confirm Arrival & Pay"}
                    </Button>
                  </div>
                )}

                <div className="text-center">
                  <a href={`https://sepolia.etherscan.io/address/${process.env.NEXT_PUBLIC_CONTRACT_ADDRESS}`} target="_blank" className="text-[10px] text-muted-foreground hover:underline flex items-center justify-center gap-1">
                    Verify Contract on Etherscan
                  </a>
                </div>
              </div>
            ) : (
              <div className="text-center py-16 text-muted-foreground border-2 border-dashed border-border/50 rounded-xl">
                <p className="mb-2">No active ride requests found.</p>
                <p className="text-xs">Fill the request form to broadcast your trip.</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <Card className="glass border-border/50 shadow-xl rounded-2xl">
        <CardHeader>
          <CardTitle>Recent Trips</CardTitle>
          <CardDescription>Your completed journey history on blockchain.</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {history.length > 0 ? history.map((ride, idx) => (
              <div key={idx} className="flex justify-between items-center p-4 bg-muted/30 rounded-xl border border-border/40">
                <div className="space-y-1">
                  <p className="font-bold text-sm">{ride.pickup} → {ride.destination}</p>
                  <p className="text-[10px] text-muted-foreground">Transaction ID: {ride.id}</p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-mono font-bold text-primary">{web3?.utils.fromWei(ride.price, "ether")} ETH</p>
                  <Badge variant="secondary" className="text-[9px]">COMPLETED</Badge>
                </div>
              </div>
            )) : (
              <p className="text-center py-4 text-sm text-muted-foreground italic">No history available.</p>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}