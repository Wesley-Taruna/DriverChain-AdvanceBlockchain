"use client"

import React, { useState } from "react"
import Image from "next/image"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useWeb3 } from "@/components/web3-provider"
import { useTransactions } from "@/components/transaction-state"
import { AlertCircle, CheckCircle, Loader2, ArrowLeft } from "lucide-react"
import { Alert, AlertDescription } from "@/components/ui/alert"

interface PassengerSignupProps {
  onBack: () => void 
}

export const PassengerSignupForm = ({ onBack }: PassengerSignupProps) => {
  // Ambil fungsi refreshState untuk memperbarui status isRegistered secara global
  const { account, contract, refreshState } = useWeb3()
  const { addTransaction, updateTransaction } = useTransactions()
  
  const [isLoading, setIsLoading] = useState(false)
  const [success, setSuccess] = useState(false)
  const [error, setError] = useState("")

  const [formData, setFormData] = useState({
    name: "",
    countryId: "",
    phoneNumber: "",
    email: "",
  })

  const handleChange = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")

    // 1. Validasi Input
    if (!formData.name || !formData.countryId || !formData.phoneNumber || !formData.email) {
      setError("Semua field wajib diisi untuk pendaftaran blockchain.")
      return
    }

    if (!contract || !account) {
      setError("Koneksi Web3 gagal. Pastikan dompet terhubung.")
      return
    }

    setIsLoading(true)
    
    // 2. Inisialisasi Notifikasi Transaksi
    const txId = addTransaction({
      type: "register_passenger",
      status: "pending",
      message: "Mendaftarkan data penumpang ke Sepolia...",
    })

    try {
      // 3. PANGGILAN KONTRAK: Pastikan TIDAK mengirim 'value' (ETH) karena fungsi nonpayable
      const receipt = await contract.methods
        .registerPassenger(
          formData.name,
          formData.countryId,
          formData.phoneNumber,
          formData.email
        )
        .send({ from: account }) // Hanya membayar Gas Fee

      // Update notifikasi transaksi
      updateTransaction(
        txId, 
        "success", 
        "Pendaftaran berhasil dikonfirmasi!", 
        receipt.transactionHash
      )
      
      setSuccess(true)

      // 4. SINKRONISASI STATE: Paksa provider untuk menarik data isRegistered terbaru
      if (refreshState) {
        await refreshState() 
      }

      // 5. REDIRECT: Kembali ke root agar page.tsx mengarahkan ke Dashboard yang benar
      setTimeout(() => {
        window.location.href = "/" 
      }, 2000)

    } catch (err: any) {
      console.error("Signup error:", err)
      // Jika error 'Likely to fail', biasanya karena user sudah terdaftar
      const errorMessage = err.message?.includes("execution reverted") 
        ? "Transaksi ditolak. Kemungkinan akun ini sudah terdaftar." 
        : err.message || "Gagal melakukan pendaftaran blockchain"
      
      setError(errorMessage)
      updateTransaction(txId, "error", "Transaksi gagal atau ditolak")
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-background via-background to-slate-900 flex flex-col">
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
          <Button onClick={onBack} variant="ghost" size="sm" className="gap-2 text-muted-foreground hover:text-foreground">
            <ArrowLeft className="w-4 h-4" />
            Ganti Peran
          </Button>
        </div>
      </header>

      <main className="flex-1 flex items-center justify-center px-8 py-12">
        <div className="max-w-xl w-full">
          <div className="glass p-10 rounded-2xl shadow-2xl border border-border/50 space-y-8 animate-in fade-in zoom-in duration-500">
            <div className="space-y-2 text-center">
              <h2 className="text-3xl font-extrabold tracking-tight">Profil Penumpang</h2>
              <p className="text-muted-foreground">Lengkapi identitas on-chain Anda untuk mulai perjalanan.</p>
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
                  Berhasil! Data Anda tercatat di Sepolia. Menuju dashboard...
                </AlertDescription>
              </Alert>
            )}

            <form onSubmit={handleSubmit} className="grid gap-6">
              <div className="space-y-2">
                <Label htmlFor="name" className="text-xs font-bold uppercase tracking-widest opacity-70">Nama Lengkap</Label>
                <Input
                  id="name"
                  placeholder="Masukkan nama sesuai identitas"
                  value={formData.name}
                  onChange={(e) => handleChange("name", e.target.value)}
                  disabled={isLoading || success}
                  className="bg-background/50 border-border focus:ring-secondary h-12"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="countryId" className="text-xs font-bold uppercase tracking-widest opacity-70">NIK / Nomor Paspor</Label>
                <Input
                  id="countryId"
                  placeholder="Nomor ID untuk verifikasi"
                  value={formData.countryId}
                  onChange={(e) => handleChange("countryId", e.target.value)}
                  disabled={isLoading || success}
                  className="bg-background/50 border-border h-12"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="phoneNumber" className="text-xs font-bold uppercase tracking-widest opacity-70">Nomor HP</Label>
                  <Input
                    id="phoneNumber"
                    placeholder="+62..."
                    value={formData.phoneNumber}
                    onChange={(e) => handleChange("phoneNumber", e.target.value)}
                    disabled={isLoading || success}
                    className="bg-background/50 border-border h-12"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="email" className="text-xs font-bold uppercase tracking-widest opacity-70">Email</Label>
                  <Input
                    id="email"
                    type="email"
                    placeholder="nama@email.com"
                    value={formData.email}
                    onChange={(e) => handleChange("email", e.target.value)}
                    disabled={isLoading || success}
                    className="bg-background/50 border-border h-12"
                  />
                </div>
              </div>

              <div className="p-4 rounded-xl bg-secondary/5 border border-secondary/20 space-y-2">
                <p className="text-[10px] font-bold text-secondary uppercase tracking-widest">Alamat Wallet Terhubung</p>
                <p className="text-xs font-mono text-muted-foreground truncate">{account}</p>
              </div>

              <Button
                type="submit"
                disabled={isLoading || success}
                className="w-full h-14 text-lg font-bold bg-gradient-to-r from-secondary to-accent hover:shadow-lg hover:shadow-secondary/20 transition-all rounded-xl"
              >
                {isLoading ? (
                  <span className="flex items-center gap-2">
                    <Loader2 className="w-5 h-5 animate-spin" /> Menandatangani Transaksi...
                  </span>
                ) : (
                  "Buat Profil Digital"
                )}
              </Button>
            </form>
          </div>
        </div>
      </main>
    </div>
  )
}