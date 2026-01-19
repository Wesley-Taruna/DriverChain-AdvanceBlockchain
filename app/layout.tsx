"use client"

import type React from "react"
import { Inter } from "next/font/google"
import { PrivyProvider } from "@privy-io/react-auth"
import { sepolia } from "viem/chains"
import { Web3Provider } from "@/components/web3-provider"
import { TransactionProvider } from "@/components/transaction-state" // Tambah ini
import { RideStateProvider } from "@/components/ride-state-manager" // Tambah ini
import { TransactionNotifications } from "@/components/transaction-notifications" // Tambah ini
import "./globals.css"


const inter = Inter({ subsets: ["latin"] })

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" className="dark">
      <body className={`${inter.className} antialiased`}>
        <PrivyProvider
          appId={process.env.NEXT_PUBLIC_PRIVY_APP_ID || ""}
          config={{
            embeddedWallets: {
              ethereum: {
                createOnLogin: "users-without-wallets",
              },
            },
            supportedChains: [sepolia],
            appearance: {
              theme: "dark",
              accentColor: "#676FFF",
            },
          }}
        >
          {/* 1. TransactionProvider harus membungkus Web3Provider agar notifikasi pendaftaran bisa muncul */}
          <TransactionProvider>
            <Web3Provider>
              {/* 2. RideStateProvider harus di dalam Web3Provider karena butuh akses ke Contract */}
              <RideStateProvider>
                {children}
          
                {/* 3. Letakkan komponen notifikasi di sini agar muncul secara global */}
                <TransactionNotifications />
              </RideStateProvider>
            </Web3Provider>
          </TransactionProvider>
        </PrivyProvider>
      </body>
    </html>
  )
}