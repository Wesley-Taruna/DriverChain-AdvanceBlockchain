"use client"

import { useState } from "react"
import { useWeb3 } from "@/components/web3-provider"
import { Header } from "@/components/header"
import { Sidebar } from "@/components/sidebar"
import { LandingPage } from "@/components/landing-page"
import { RoleSelectionPage } from "@/components/role-selection-page"
import { DriverSignupForm } from "@/components/driver-signup-form"
import { PassengerSignupForm } from "@/components/passenger-signup-form"
import { DriverPortal } from "@/components/driver-portal"
import { PassengerPortal } from "@/components/passenger-portal"
import { ProfilePage } from "@/components/profile-page"
import { Loader2 } from "lucide-react"

function DashboardContent() {
  // Ambil status autentikasi Privy dan registrasi Blockchain
  const { account, userRole, isAuthenticated, isLoading, isRegistered } = useWeb3()
  
  const [activeTab, setActiveTab] = useState<"driverchain" | "profile" | "driver-portal">("driverchain")
  // State untuk melacak pilihan role sementara sebelum transaksi blockchain berhasil
  const [pendingRole, setPendingRole] = useState<"driver" | "passenger" | null>(null)

  // 1. Loading State: Menunggu Privy & Blockchain siap
  if (isLoading) {
    return (
      <div className="h-screen flex items-center justify-center bg-background">
        <Loader2 className="animate-spin w-10 h-10 text-primary" />
      </div>
    )
  }

  // 2. Belum Login: Tampilkan Landing Page
  if (!isAuthenticated || !account) {
    return <LandingPage />
  }

  // 3. Login tapi Belum Terdaftar: Alur Pendaftaran
  if (!isRegistered) {
    // Jika belum memilih role, tampilkan halaman pemilihan
    if (!pendingRole) {
      return <RoleSelectionPage onSelectRole={(role) => setPendingRole(role)} />
    }

    // Tampilkan form sesuai pilihan role
    return pendingRole === "driver" ? (
      <DriverSignupForm onBack={() => setPendingRole(null)} />
    ) : (
      <PassengerSignupForm onBack={() => setPendingRole(null)} />
    )
  }

  // 4. Dashboard: Untuk user yang sudah terverifikasi di Blockchain
  return (
    <div className="flex h-screen overflow-hidden bg-background">
      <Sidebar activeTab={activeTab} onTabChange={setActiveTab} />
      <div className="flex-1 flex flex-col overflow-hidden">
        <Header
          showBecomeDriver={userRole === "passenger"}
          onBecomeDriverClick={() => {/* Logika upgrade role jika diperlukan */}}
          showDriverPortal={userRole === "driver"}
          onDriverPortalClick={() => setActiveTab("driver-portal")}
        />
        <main className="flex-1 overflow-y-auto">
          <div className="p-8">
            {activeTab === "driverchain" && <PassengerPortal />}
            {activeTab === "profile" && <ProfilePage />}
            {activeTab === "driver-portal" && <DriverPortal />}
          </div>
        </main>
      </div>
    </div>
  )
}

export default function Home() {
  return <DashboardContent />
}