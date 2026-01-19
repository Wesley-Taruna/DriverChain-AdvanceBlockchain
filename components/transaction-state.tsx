"use client"

import { createContext, useContext, useState, useCallback, type ReactNode } from "react"

export interface Transaction {
  id: string
  // Menambahkan tipe registrasi agar sesuai dengan alur Sign-up Anda
  type: "accept_ride" | "fund_escrow" | "complete_ride" | "confirm_arrival" | "register_driver" | "register_passenger" | "request_ride"
  status: "pending" | "success" | "error"
  hash?: string // Properti opsional untuk menyimpan Hash dari Etherscan
  message: string
  timestamp: number
}

interface TransactionContextType {
  transactions: Transaction[]
  // Menambahkan hash sebagai parameter opsional saat transaksi berhasil
  addTransaction: (tx: Omit<Transaction, "id" | "timestamp">) => string
  updateTransaction: (id: string, status: Transaction["status"], message?: string, hash?: string) => void
  removeTransaction: (id: string) => void
}

const TransactionContext = createContext<TransactionContextType | undefined>(undefined)

export const TransactionProvider = ({ children }: { children: ReactNode }) => {
  const [transactions, setTransactions] = useState<Transaction[]>([])

  const addTransaction = useCallback((tx: Omit<Transaction, "id" | "timestamp">) => {
    const id = `tx-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`
    const newTx: Transaction = {
      ...tx,
      id,
      timestamp: Date.now(),
    }
    setTransactions((prev) => [newTx, ...prev])
    return id
  }, [])

  const updateTransaction = useCallback((id: string, status: Transaction["status"], message?: string, hash?: string) => {
    setTransactions((prev) =>
      prev.map((tx) =>
        tx.id === id
          ? {
              ...tx,
              status,
              hash: hash || tx.hash, // Simpan hash transaksi untuk link Etherscan
              message: message || tx.message,
            }
          : tx,
      ),
    )
  }, [])

  const removeTransaction = useCallback(() => {
    setTransactions([])
  }, [])

  return (
    <TransactionContext.Provider value={{ 
      transactions, 
      addTransaction, 
      updateTransaction, 
      removeTransaction // PASTIKAN MASUK KE VALUE
    }}>
      {children}
    </TransactionContext.Provider>
  )
}

export const useTransactions = () => {
  const context = useContext(TransactionContext)
  if (!context) {
    throw new Error("useTransactions must be used within TransactionProvider")
  }
  return context
}