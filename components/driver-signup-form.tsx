"use client"

import React, { useState } from "react"
import Image from "next/image"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useWeb3 } from "@/components/web3-provider"
import { useTransactions } from "@/components/transaction-state"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { AlertCircle, CheckCircle, Loader2, ArrowLeft, CarFront } from "lucide-react"
import { Alert, AlertDescription } from "@/components/ui/alert"

interface DriverSignupProps {
  onBack: () => void // Menerima prop navigasi dari page.tsx
}

export const DriverSignupForm = ({ onBack }: DriverSignupProps) => {
  // Integrasi dengan Provider Blockchain dan Notifikasi Transaksi
  const { account, contract, web3 } = useWeb3()
  const { addTransaction, updateTransaction } = useTransactions()
  
  const [isLoading, setIsLoading] = useState(false)
  const [success, setSuccess] = useState(false)
  const [error, setError] = useState("")

  const [formData, setFormData] = useState({
    name: "",
    countryId: "",
    driverLicense: "", // Plat Nomor
    vehicleType: "" as "Sedan" | "SUV" | "Van" | "Premium" | "",
    farePerKm: "", // Tarif dalam ETH
  })

  const handleChange = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")

    // Validasi input data pengemudi sesuai persyaratan
    if (!formData.name || !formData.countryId || !formData.driverLicense || !formData.vehicleType || !formData.farePerKm) {
      setError("Please fill all fields to register your driver identity on-chain.")
      return
    }

    if (!contract || !account || !web3) {
      setError("Web3 connection not ready. Please try again.")
      return
    }

    setIsLoading(true)

    // Inisialisasi notifikasi pendaftaran
    const txId = addTransaction({
      type: "register_driver",
      status: "pending",
      message: "Writing driver profile to Sepolia blockchain...",
    })

    try {
      // Konversi Fare dari ETH ke Wei untuk Smart Contract
      const fareInWei = web3.utils.toWei(formData.farePerKm, "ether")

      // PANGGILAN CONTRACT RIIL: Menyimpan data pengemudi secara permanen
      const receipt = await contract.methods
        .registerDriver(
          formData.name,
          formData.countryId,
          formData.driverLicense,
          formData.vehicleType,
          fareInWei
        )
        .send({ from: account })

      // Update transaksi dengan link Etherscan
      updateTransaction(
        txId, 
        "success", 
        "Driver profile confirmed on-chain!", 
        receipt.transactionHash
      )
      
     
      setSuccess(true)

      setTimeout(() => {
        window.location.href = "/dashboard"; // Paksa refresh ke dashboard
      }, 2000)
      
      // Aplikasi akan otomatis memuat Dashboard karena status isRegistered di Web3Provider berubah
    } catch (err: any) {
      console.error("Signup error:", err)
      setError(err.message || "Transaction failed or rejected by wallet")
      updateTransaction(txId, "error", "Registration transaction failed")
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-background via-background to-slate-900 flex flex-col">
      {/* Header dengan Identitas DriverChain */}
      <header className="glass border-b border-border sticky top-0 z-50">
        <div className="max-w-6xl mx-auto px-8 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="w-10 h-10 rounded-lg overflow-hidden bg-primary/10 flex items-center justify-center border border-primary/20">
              <Image src="/logo.png" alt="Logo" width={40} height={40} className="object-cover" />
            </div>
            <h1 className="text-xl font-bold bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent italic">
              DriverChain
            </h1>
          </div>
          <Button onClick={onBack} variant="ghost" size="sm" className="gap-2 text-muted-foreground">
            <ArrowLeft className="w-4 h-4" />
            Change Role
          </Button>
        </div>
      </header>

      <main className="flex-1 flex items-center justify-center px-8 py-12">
        <div className="max-w-2xl w-full">
          <div className="glass p-10 rounded-2xl shadow-2xl border border-border/50 space-y-8">
            <div className="space-y-2 text-center">
              <h2 className="text-3xl font-extrabold tracking-tight">Driver Registration</h2>
              <p className="text-muted-foreground font-medium">Set your vehicle details and fare on the blockchain.</p>
            </div>

            {error && (
              <Alert variant="destructive" className="bg-red-500/10 border-red-500/20 text-red-400">
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}

            {success && (
              <Alert className="bg-green-500/10 border-green-500/30">
                <CheckCircle className="h-4 w-4 text-green-500" />
                <AlertDescription className="text-green-400 font-medium">
                  Driver profile secured! Verified on Etherscan. Entering portal...
                </AlertDescription>
              </Alert>
            )}

            <form onSubmit={handleSubmit} className="grid gap-6">
              {/* Data Pribadi */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="name" className="text-[10px] font-bold uppercase tracking-widest opacity-60">Full Name</Label>
                  <Input
                    id="name"
                    placeholder="Enter legal name"
                    value={formData.name}
                    onChange={(e) => handleChange("name", e.target.value)}
                    disabled={isLoading || success}
                    className="bg-background/50 border-border h-12"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="countryId" className="text-[10px] font-bold uppercase tracking-widest opacity-60">Country ID</Label>
                  <Input
                    id="countryId"
                    placeholder="ID / Passport Number"
                    value={formData.countryId}
                    onChange={(e) => handleChange("countryId", e.target.value)}
                    disabled={isLoading || success}
                    className="bg-background/50 border-border h-12"
                  />
                </div>
              </div>

              {/* Data Kendaraan */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="driverLicense" className="text-[10px] font-bold uppercase tracking-widest opacity-60">Plate Number</Label>
                  <Input
                    id="driverLicense"
                    placeholder="B 1234 ABC"
                    value={formData.driverLicense}
                    onChange={(e) => handleChange("driverLicense", e.target.value)}
                    disabled={isLoading || success}
                    className="bg-background/50 border-border h-12"
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-[10px] font-bold uppercase tracking-widest opacity-60">Vehicle Type</Label>
                  <Select 
                    value={formData.vehicleType} 
                    onValueChange={(value) => handleChange("vehicleType", value)} 
                    disabled={isLoading || success}
                  >
                    <SelectTrigger className="bg-background/50 border-border h-12">
                      <SelectValue placeholder="Select vehicle" />
                    </SelectTrigger>
                    <SelectContent className="bg-card border-border">
                      <SelectItem value="Sedan">Sedan</SelectItem>
                      <SelectItem value="SUV">SUV</SelectItem>
                      <SelectItem value="Van">Van</SelectItem>
                      <SelectItem value="Premium">Premium Luxury</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              {/* Tarif */}
              <div className="space-y-2">
                <Label htmlFor="farePerKm" className="text-[10px] font-bold uppercase tracking-widest opacity-60">Fare per KM (ETH)</Label>
                <div className="relative">
                  <Input
                    id="farePerKm"
                    type="number"
                    step="0.0001"
                    placeholder="0.001"
                    value={formData.farePerKm}
                    onChange={(e) => handleChange("farePerKm", e.target.value)}
                    disabled={isLoading || success}
                    className="bg-background/50 border-border h-12 pr-12"
                  />
                  <span className="absolute right-4 top-1/2 -translate-y-1/2 text-xs font-bold text-muted-foreground uppercase">ETH</span>
                </div>
              </div>

              <div className="p-4 rounded-xl bg-primary/5 border border-primary/20 flex items-center gap-3">
                <CarFront className="w-5 h-5 text-primary" />
                <div className="text-[10px] text-muted-foreground leading-relaxed">
                  By registering, your vehicle details and fare will be publicly verifiable on the 
                  <strong> Sepolia Testnet</strong>.
                </div>
              </div>

              <Button
                type="submit"
                disabled={isLoading || success}
                className="w-full h-14 text-lg font-bold bg-gradient-to-r from-primary to-secondary hover:shadow-xl hover:shadow-primary/20 transition-all rounded-xl"
              >
                {isLoading ? (
                  <span className="flex items-center gap-2">
                    <Loader2 className="w-5 h-5 animate-spin" /> Publishing Profile...
                  </span>
                ) : (
                  "Complete On-Chain Registration"
                )}
              </Button>
            </form>
          </div>
        </div>
      </main>
    </div>
  )
}