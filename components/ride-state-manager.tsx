"use client"

import { createContext, useContext, useState, useCallback, type ReactNode } from "react"
import { useTransactions } from "@/components/transaction-state"
import { useWeb3 } from "@/components/web3-provider"
import { toast } from "./ui/use-toast"

interface RideStateContextType {
  isLoading: boolean
  createRide: (pickup: string, destination: string, fare: string) => Promise<void>
  acceptRide: (id: string) => Promise<void>
  fundRide: (id: string, value: string) => Promise<void>
  completeRide: (id: string) => Promise<void>
  confirmArrival: (id: string) => Promise<void>
  cancelRide: (rideId: string) => Promise<void>
}

const RideStateContext = createContext<RideStateContextType | undefined>(undefined)

export const RideStateProvider = ({ children }: { children: ReactNode }) => {
  const { account, contract } = useWeb3()
  const { addTransaction, updateTransaction } = useTransactions()
  const [isLoading, setIsLoading] = useState(false)

  // Langkah 3: Create Ride (Passenger)
  const createRide = useCallback(async (pickup: string, destination: string, fare: string) => {
    if (!contract || !account) return
    setIsLoading(true)
    const txId = addTransaction({ type: "request_ride", status: "pending", message: "Step 3: Creating Ride Request..." })
    try {
      const receipt = await contract.methods.requestRide(pickup, destination).send({ from: account, value: fare })
      updateTransaction(txId, "success", "Ride Requested!", receipt.transactionHash)
    } catch (err: any) { updateTransaction(txId, "error", err.message) }
    finally { setIsLoading(false) }
  }, [account, contract, addTransaction, updateTransaction])

  // Langkah 4: Accept Ride (Driver)
  const acceptRide = useCallback(async (id: string) => {
    if (!contract || !account) return
    setIsLoading(true)
    const txId = addTransaction({ type: "accept_ride", status: "pending", message: "Step 4: Driver Accepting Ride..." })
    try {
      const receipt = await contract.methods.acceptRide(id).send({ from: account })
      updateTransaction(txId, "success", "Ride Accepted!", receipt.transactionHash)
    } catch (err: any) { updateTransaction(txId, "error", err.message) }
    finally { setIsLoading(false) }
  }, [account, contract, addTransaction, updateTransaction])

  // Langkah 5: Fund Ride (Passenger)
  const fundRide = useCallback(async (id: string, value: string) => {
    if (!contract || !account) return
    setIsLoading(true)
    const txId = addTransaction({ type: "fund_escrow", status: "pending", message: "Step 5: Funding Escrow..." })
    try {
      const receipt = await contract.methods.fundRide(id).send({ from: account, value })
      updateTransaction(txId, "success", "Escrow Funded!", receipt.transactionHash)
    } catch (err: any) { updateTransaction(txId, "error", err.message) }
    finally { setIsLoading(false) }
  }, [account, contract, addTransaction, updateTransaction])

  // Langkah 6: Complete Ride (Driver)
  const completeRide = useCallback(async (id: string) => {
    if (!contract || !account) return
    setIsLoading(true)
    const txId = addTransaction({ type: "complete_ride", status: "pending", message: "Driver Completing Trip..." })
    try {
      const receipt = await contract.methods.completeRide(id).send({ from: account })
      updateTransaction(txId, "success", "Arrived!", receipt.transactionHash)
    } catch (err: any) { updateTransaction(txId, "error", "Make sure you are the Driver") }
    finally { setIsLoading(false) }
  }, [account, contract, addTransaction, updateTransaction])

  // Langkah 7: Confirm Arrival (Passenger)
  const confirmArrival = useCallback(async (id: string) => {
    if (!contract || !account) return
    setIsLoading(true)
    const txId = addTransaction({ type: "confirm_arrival", status: "pending", message: "Step 7: Confirming & Releasing Funds..." })
    try {
      const receipt = await contract.methods.confirmArrival(id).send({ from: account })
      updateTransaction(txId, "success", "Payment Released!", receipt.transactionHash)
    } catch (err: any) { updateTransaction(txId, "error", "Status must be Arrived (3)") }
    finally { setIsLoading(false) }
  }, [account, contract, addTransaction, updateTransaction])

  // Cancel Ride (Passenger)
  const cancelRide = useCallback(async (rideId: string) => {
  if (!contract || !account) return;
  setIsLoading(true);
  try {
    // Memanggil fungsi cancelRide di Smart Contract
    await contract.methods.cancelRide(rideId).send({ from: account });
    
    toast({
      title: "Ride Cancelled",
      description: "Your ETH has been refunded to your wallet.",
    });
  } catch (err: any) {
    toast({
      variant: "destructive",
      title: "Cancel Failed",
      description: err.message,
    });
  } finally {
    setIsLoading(false);
  }
}, [contract, account, toast]);

  return (
    <RideStateContext.Provider value={{ isLoading, createRide, fundRide, acceptRide, completeRide, confirmArrival, cancelRide }}>
      {children}
    </RideStateContext.Provider>
  )
}

export const useRideState = () => {
  const context = useContext(RideStateContext)
  if (!context) throw new Error("useRideState must be used within RideStateProvider")
  return context
}