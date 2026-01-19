"use client"

import { useTransactions } from "./transaction-state"
import { AlertCircle, CheckCircle, ExternalLink, Loader2, X } from "lucide-react"

export const TransactionNotifications = () => {
  const { transactions, removeTransaction } = useTransactions()

  // Hanya tampilkan maksimal 3 notifikasi terbaru agar tidak penuh
  const activeTransactions = transactions.slice(0, 3)

  if (activeTransactions.length === 0) return null

  return (
    <div className="fixed bottom-6 right-6 z-[100] flex flex-col gap-3 w-full max-w-sm">
      {activeTransactions.map((tx) => (
        <div
          key={tx.id}
          className={`glass p-4 rounded-xl border shadow-2xl animate-in slide-in-from-right-5 transition-all ${
            tx.status === "error" ? "border-red-500/50 bg-red-900/20" : "border-primary/30 bg-card/90"
          }`}
        >
          <div className="flex items-start gap-3">
            <div className="mt-1">
              {tx.status === "pending" && <Loader2 className="w-4 h-4 text-primary animate-spin" />}
              {tx.status === "success" && <CheckCircle className="w-4 h-4 text-green-400" />}
              {tx.status === "error" && <AlertCircle className="w-4 h-4 text-red-400" />}
            </div>
            
            <div className="flex-1 space-y-1">
              <div className="flex justify-between items-start">
                <p className="text-[10px] font-bold uppercase tracking-widest opacity-60">
                  {tx.type.replace("_", " ")}
                </p>
                
                {/* TOMBOL CLOSE (X) */}
                <button 
                  onClick={() => removeTransaction(tx.id)}
                  className="p-1 -mr-1 hover:bg-white/10 rounded-full transition-colors"
                >
                  <X className="w-3.5 h-3.5 text-muted-foreground" />
                </button>
              </div>

              <p className="text-sm font-medium leading-tight pr-4">{tx.message}</p>
              
              {tx.hash && (
                <a
                  href={`https://sepolia.etherscan.io/tx/${tx.hash}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-1 text-[10px] text-primary hover:underline pt-1"
                >
                  <ExternalLink className="w-3 h-3" /> View on Etherscan
                </a>
              )}
            </div>
          </div>
        </div>
      ))}
    </div>
  )
}