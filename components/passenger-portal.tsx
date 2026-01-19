"use client"

import { useState, useEffect, useCallback } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { useWeb3 } from "@/components/web3-provider"
import { useRideState } from "@/components/ride-state-manager"
import { useToast } from "@/hooks/use-toast"
import { PassengerRequestForm } from "@/components/passenger-request-form"
import { AlertCircle, MapPin, DollarSign, Loader2, ExternalLink, RefreshCcw, CheckCircle2 } from "lucide-react"

export const PassengerPortal = () => {
  const { account, contract, web3 } = useWeb3()
  // PENTING: Gunakan confirmArrival, bukan completeRide (completeRide milik driver)
  const { fundRide, confirmArrival, isLoading } = useRideState()
  const { toast } = useToast()
  
  const [activeRide, setActiveRide] = useState<any>(null)
  const [history, setHistory] = useState<any[]>([])
  const [isFetching, setIsFetching] = useState(false)

  // 1. FUNGSI: Fetch Data
  const fetchMyRides = useCallback(async () => {
    if (!contract || !account || !web3) return
    // Jangan set isFetching(true) jika ini auto-refresh (biar gak kedip-kedip)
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
            currentActive = ride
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
  }, [contract, account, web3, activeRide]) // activeRide jadi dependency biar refresh halus

  // 2. LOGIKA BARU: Auto-Refresh setiap 3 detik jika ada ride aktif
  useEffect(() => {
    fetchMyRides()
    if (activeRide) {
      const interval = setInterval(fetchMyRides, 3000) // Cek blockchain tiap 3 detik
      return () => clearInterval(interval)
    }
  }, [fetchMyRides, activeRide]) // Re-run jika activeRide berubah

  // 3. FUNGSI ACTION (Menggunakan RideStateManager)
  const handlePayment = async () => {
    if (!activeRide) return
    try {
      await fundRide(activeRide.id, activeRide.price) // Hapus 'activeRide.price' jika pakai kode baru saya
      // fetchMyRides akan dipanggil otomatis oleh interval atau manual
    } catch (err: any) {
      toast({ variant: "destructive", title: "Error", description: err.message })
    }
  }

  const handleConfirm = async () => {
    if (!activeRide) return
    try {
      await confirmArrival(activeRide.id)
      toast({ title: "Success", description: "Ride Finished & Paid!" })
    } catch (err: any) {
      toast({ variant: "destructive", title: "Error", description: err.message })
    }
  }

  // --- RENDER ---
  if (!account) return <div className="text-center p-10">Connect Wallet First</div>

  function cancelRide(id: any): void {
    throw new Error("Function not implemented.")
  }

  return (
    <div className="space-y-8 pb-10">
      <div className="flex justify-between items-end">
        <div>
          <h2 className="text-3xl font-extrabold tracking-tight">Passenger Portal</h2>
          <p className="text-muted-foreground">Manage your decentralized trips.</p>
        </div>
        <Button variant="outline" size="sm" onClick={fetchMyRides} disabled={isFetching}>
          {isFetching ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <RefreshCcw className="w-4 h-4 mr-2" />}
          Sync Now
        </Button>
      </div>

      <div className="grid gap-8 lg:grid-cols-2">
        {/* Kiri: Form Request */}
        <Card className="glass border-border/50 shadow-xl">
          <CardHeader>
            <CardTitle>Request Ride</CardTitle>
            <CardDescription>Step 1: Create Order</CardDescription>
          </CardHeader>
          <CardContent>
            <PassengerRequestForm />
          </CardContent>
        </Card>

        {/* Kanan: Status Aktif */}
        <Card className="glass border-border/50 shadow-xl bg-gradient-to-br from-card to-secondary/5">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              Current Journey
              {activeRide && (
                <Badge className={
                  Number(activeRide.status) === 3 ? "bg-green-500 animate-pulse" : "bg-blue-500"
                }>
                  {["Searching", "Accepted", "Funded", "ARRIVED", "Finished"][activeRide.status]}
                </Badge>
              )}
            </CardTitle>
          </CardHeader>
          <CardContent>
            {activeRide ? (
              <div className="space-y-6">
                <div className="p-4 bg-background/50 rounded-lg border border-border/50">
                  <div className="flex items-center gap-3 mb-2">
                    <MapPin className="text-primary w-5 h-5" />
                    <span className="font-bold">{activeRide.pickup} → {activeRide.destination}</span>
                  </div>
                  <div className="flex items-center gap-3 text-sm text-muted-foreground">
                    <DollarSign className="text-secondary w-4 h-4" />
                    <span>{web3?.utils.fromWei(activeRide.price, "ether")} ETH</span>
                  </div>
                </div>

                {/*cancel ride button*/}
                {Number(activeRide.status) < 2 && (
                  <Button 
                    variant="destructive" 
                    onClick={() => cancelRide(activeRide.id)}
                    disabled={isLoading}
                    className="w-full mt-2 outline-none border-none opacity-80 hover:opacity-100"
                  >
                    {isLoading ? <Loader2 className="animate-spin mr-2" /> : null}
                    Cancel Ride & Refund ETH
                  </Button>
                )}

                {/* LOGIKA TOMBOL PINTAR */}
                
                {/* Status 0: Menunggu Driver */}
                {Number(activeRide.status) === 0 && (
                  <div className="text-center py-4 text-sm text-muted-foreground animate-pulse">
                    Waiting for a driver to accept...
                  </div>
                )}

                {/* Status 1: Driver Terima -> Bayar Escrow */}
                {Number(activeRide.status) === 1 && (
                  <Button onClick={handlePayment} disabled={isLoading} className="w-full bg-yellow-600 hover:bg-yellow-700">
                    {isLoading ? <Loader2 className="animate-spin mr-2" /> : "💸 Fund Escrow"}
                  </Button>
                )}

                {/* Status 2: Menunggu Driver Sampai (YANG HILANG TADI) */}
                {Number(activeRide.status) === 2 && (
                  <div className="p-4 bg-blue-500/10 border border-blue-500/20 rounded-lg text-center space-y-2">
                    <Loader2 className="w-8 h-8 text-blue-400 animate-spin mx-auto" />
                    <p className="font-bold text-blue-400">Enjoy Your Trip...</p>
                    <p className="text-xs text-muted-foreground">Screen will update automatically when trip is done.</p>
                  </div>
                )}

                {/* Status 3: Driver Sampai -> Konfirmasi */}
                {Number(activeRide.status) === 3 && (
                  <div className="space-y-2 animate-in fade-in slide-in-from-bottom-4">
                    <div className="flex items-center justify-center gap-2 text-green-500 font-bold mb-2">
                      <CheckCircle2 /> Trip Complete !
                    </div>
                    <Button onClick={handleConfirm} disabled={isLoading} className="w-full h-12 text-lg bg-green-600 hover:bg-green-700 shadow-green-500/20 shadow-lg">
                      {isLoading ? <Loader2 className="animate-spin mr-2" /> : "✅ Confirm Arrival"}
                    </Button>
                  </div>
                )}

                <div className="text-center pt-2">
                  <a href={`https://sepolia.etherscan.io/address/${process.env.NEXT_PUBLIC_CONTRACT_ADDRESS}`} target="_blank" className="text-[10px] text-muted-foreground hover:underline">
                    View on Etherscan
                  </a>
                </div>
              </div>
            ) : (
              <div className="text-center py-10 text-muted-foreground">
                No active ride. Fill the form to start!
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* History Section (Sama seperti sebelumnya) */}
    </div>
  )
}