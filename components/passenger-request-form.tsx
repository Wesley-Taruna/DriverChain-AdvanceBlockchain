"use client"

import React, { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useToast } from "@/hooks/use-toast"
import { useRideState } from "@/components/ride-state-manager" // Logic blockchain
import { useWeb3 } from "@/components/web3-provider" // Untuk konversi Wei
import { MapPin, Navigation, Loader2, Wallet } from "lucide-react"

export const PassengerRequestForm = () => {
  const { toast } = useToast()
  const { createRide } = useRideState()
  const { web3, account } = useWeb3()
  
  const [isLoading, setIsLoading] = useState(false)
  const [formData, setFormData] = useState({
    pickup: "",
    destination: "",
    distance: "1",
  })

  // Estimasi biaya: Jarak * 0.001 ETH (Contoh statis, bisa disesuaikan)
  const estimatedFare = (parseFloat(formData.distance) * 0.001).toFixed(4)

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!formData.pickup || !formData.destination || !formData.distance) {
      toast({
        title: "Missing Information",
        description: "Please fill in both locations and the distance.",
        variant: "destructive",
      })
      return
    }

    if (!web3 || !account) {
      toast({
        title: "Not Connected",
        description: "Please connect your wallet via Privy first.",
        variant: "destructive",
      })
      return
    }

    setIsLoading(true)

    try {
      // Konversi estimasi fare ke Wei untuk dikirim ke Smart Contract
      const fareInWei = web3.utils.toWei(estimatedFare, "ether")
      
      // Panggil fungsi blockchain dari RideStateProvider
      await createRide(formData.pickup, formData.destination, fareInWei)

      toast({
        title: "Ride Requested!",
        description: "Your request and ETH are now locked in the escrow contract.",
      })
      
      setFormData({ pickup: "", destination: "", distance: "1" })
    } catch (err: any) {
      console.error(err)
      toast({
        title: "Transaction Failed",
        description: err.message || "Could not complete the request.",
        variant: "destructive",
      })
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="pickup" className="text-xs font-bold uppercase tracking-widest opacity-70 flex items-center gap-2">
            <MapPin className="w-3 h-3 text-secondary" /> Pickup Location
          </Label>
          <Input
            id="pickup"
            name="pickup"
            value={formData.pickup}
            onChange={handleChange}
            placeholder="e.g. Grand Indonesia"
            disabled={isLoading}
            className="bg-background/50 border-border h-12"
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="destination" className="text-xs font-bold uppercase tracking-widest opacity-70 flex items-center gap-2">
            <Navigation className="w-3 h-3 text-primary" /> Destination
          </Label>
          <Input
            id="destination"
            name="destination"
            value={formData.destination}
            onChange={handleChange}
            placeholder="e.g. Soekarno-Hatta Airport"
            disabled={isLoading}
            className="bg-background/50 border-border h-12"
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="distance" className="text-xs font-bold uppercase tracking-widest opacity-70">
            Est. Distance (km)
          </Label>
          <Input
            id="distance"
            type="number"
            name="distance"
            value={formData.distance}
            onChange={handleChange}
            min="0.5"
            step="0.5"
            disabled={isLoading}
            className="bg-background/50 border-border h-12"
          />
        </div>
      </div>

      {/* Info Estimasi Biaya Blockchain */}
      <div className="p-4 rounded-xl bg-primary/5 border border-primary/20 space-y-3">
        <div className="flex justify-between items-center text-sm">
          <span className="text-muted-foreground">Estimated Fare:</span>
          <span className="font-bold text-primary">{estimatedFare} ETH</span>
        </div>
        <div className="flex items-start gap-2 text-[10px] text-muted-foreground leading-relaxed">
          <Wallet className="w-3 h-3 mt-0.5 flex-shrink-0" />
          <p>
            Funds will be held in the <strong>Escrow Contract</strong> on Sepolia and only released 
            to the driver after you confirm the arrival.
          </p>
        </div>
      </div>

      <Button 
        type="submit" 
        disabled={isLoading} 
        className="w-full h-14 text-lg font-bold bg-primary hover:bg-primary/90 shadow-lg shadow-primary/20 transition-all"
      >
        {isLoading ? (
          <span className="flex items-center gap-2">
            <Loader2 className="w-5 h-5 animate-spin" /> Processing ETH...
          </span>
        ) : (
          "Request Ride"
        )}
      </Button>
    </form>
  )
}