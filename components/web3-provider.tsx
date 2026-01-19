"use client"

import { createContext, useContext, useEffect, useState, useCallback, useRef,type ReactNode } from "react"
import { usePrivy, useWallets } from "@privy-io/react-auth"
import Web3 from "web3"

// 1. ABI LENGKAP - Jangan ada yang terhapus agar '.methods' terbaca
const ABI: any[] = [
  
	{
		"inputs": [
			{
				"internalType": "uint256",
				"name": "_rideId",
				"type": "uint256"
			}
		],
		"name": "acceptRide",
		"outputs": [],
		"stateMutability": "nonpayable",
		"type": "function"
	},
	{
		"inputs": [
			{
				"internalType": "uint256",
				"name": "_rideId",
				"type": "uint256"
			}
		],
		"name": "completeRide",
		"outputs": [],
		"stateMutability": "nonpayable",
		"type": "function"
	},
	{
		"inputs": [
			{
				"internalType": "uint256",
				"name": "_rideId",
				"type": "uint256"
			}
		],
		"name": "confirmArrival",
		"outputs": [],
		"stateMutability": "nonpayable",
		"type": "function"
	},
	{
		"anonymous": false,
		"inputs": [
			{
				"indexed": true,
				"internalType": "address",
				"name": "driver",
				"type": "address"
			},
			{
				"indexed": false,
				"internalType": "string",
				"name": "name",
				"type": "string"
			}
		],
		"name": "DriverRegistered",
		"type": "event"
	},
	{
		"inputs": [
			{
				"internalType": "uint256",
				"name": "_rideId",
				"type": "uint256"
			}
		],
		"name": "fundRide",
		"outputs": [],
		"stateMutability": "payable",
		"type": "function"
	},
	{
		"anonymous": false,
		"inputs": [
			{
				"indexed": true,
				"internalType": "address",
				"name": "passenger",
				"type": "address"
			},
			{
				"indexed": false,
				"internalType": "string",
				"name": "name",
				"type": "string"
			}
		],
		"name": "PassengerRegistered",
		"type": "event"
	},
	{
		"inputs": [
			{
				"internalType": "string",
				"name": "_name",
				"type": "string"
			},
			{
				"internalType": "string",
				"name": "_countryId",
				"type": "string"
			},
			{
				"internalType": "string",
				"name": "_plate",
				"type": "string"
			},
			{
				"internalType": "string",
				"name": "_vehicle",
				"type": "string"
			},
			{
				"internalType": "uint256",
				"name": "_fare",
				"type": "uint256"
			}
		],
		"name": "registerDriver",
		"outputs": [],
		"stateMutability": "nonpayable",
		"type": "function"
	},
	{
		"inputs": [
			{
				"internalType": "string",
				"name": "_name",
				"type": "string"
			},
			{
				"internalType": "string",
				"name": "_countryId",
				"type": "string"
			},
			{
				"internalType": "string",
				"name": "_phone",
				"type": "string"
			},
			{
				"internalType": "string",
				"name": "_email",
				"type": "string"
			}
		],
		"name": "registerPassenger",
		"outputs": [],
		"stateMutability": "nonpayable",
		"type": "function"
	},
	{
		"inputs": [
			{
				"internalType": "string",
				"name": "_pickup",
				"type": "string"
			},
			{
				"internalType": "string",
				"name": "_dest",
				"type": "string"
			}
		],
		"name": "requestRide",
		"outputs": [],
		"stateMutability": "payable",
		"type": "function"
	},
	{
		"anonymous": false,
		"inputs": [
			{
				"indexed": true,
				"internalType": "uint256",
				"name": "rideId",
				"type": "uint256"
			},
			{
				"indexed": false,
				"internalType": "enum DriverChain.Status",
				"name": "status",
				"type": "uint8"
			}
		],
		"name": "RideAction",
		"type": "event"
	},
	{
		"inputs": [
			{
				"internalType": "address",
				"name": "",
				"type": "address"
			}
		],
		"name": "drivers",
		"outputs": [
			{
				"internalType": "address",
				"name": "wallet",
				"type": "address"
			},
			{
				"internalType": "string",
				"name": "name",
				"type": "string"
			},
			{
				"internalType": "string",
				"name": "countryId",
				"type": "string"
			},
			{
				"internalType": "string",
				"name": "plateNumber",
				"type": "string"
			},
			{
				"internalType": "string",
				"name": "vehicleType",
				"type": "string"
			},
			{
				"internalType": "uint256",
				"name": "fare",
				"type": "uint256"
			},
			{
				"internalType": "bool",
				"name": "isRegistered",
				"type": "bool"
			}
		],
		"stateMutability": "view",
		"type": "function"
	},
	{
		"inputs": [
			{
				"internalType": "address",
				"name": "",
				"type": "address"
			}
		],
		"name": "passengers",
		"outputs": [
			{
				"internalType": "address",
				"name": "wallet",
				"type": "address"
			},
			{
				"internalType": "string",
				"name": "name",
				"type": "string"
			},
			{
				"internalType": "string",
				"name": "countryId",
				"type": "string"
			},
			{
				"internalType": "string",
				"name": "phoneNumber",
				"type": "string"
			},
			{
				"internalType": "string",
				"name": "email",
				"type": "string"
			},
			{
				"internalType": "bool",
				"name": "isRegistered",
				"type": "bool"
			}
		],
		"stateMutability": "view",
		"type": "function"
	},
	{
		"inputs": [],
		"name": "rideCount",
		"outputs": [
			{
				"internalType": "uint256",
				"name": "",
				"type": "uint256"
			}
		],
		"stateMutability": "view",
		"type": "function"
	},
	{
		"inputs": [
			{
				"internalType": "uint256",
				"name": "",
				"type": "uint256"
			}
		],
		"name": "rides",
		"outputs": [
			{
				"internalType": "uint256",
				"name": "id",
				"type": "uint256"
			},
			{
				"internalType": "address payable",
				"name": "passenger",
				"type": "address"
			},
			{
				"internalType": "address payable",
				"name": "driver",
				"type": "address"
			},
			{
				"internalType": "string",
				"name": "pickup",
				"type": "string"
			},
			{
				"internalType": "string",
				"name": "destination",
				"type": "string"
			},
			{
				"internalType": "uint256",
				"name": "price",
				"type": "uint256"
			},
			{
				"internalType": "enum DriverChain.Status",
				"name": "status",
				"type": "uint8"
			}
		],
		"stateMutability": "view",
		"type": "function"
	}
];

// 2. KONFIGURASI ENV
const CONTRACT_ADDRESS = (process.env.NEXT_PUBLIC_CONTRACT_ADDRESS || "").trim().replace(/['"]+/g, '');
const INFURA_URL = (process.env.NEXT_PUBLIC_INFURA_URL || "").trim().replace(/['"]+/g, '');
// ... (Bagian ABI dan KONFIGURASI ENV tetap sama seperti di file Anda)

interface Web3ContextType {
  account: string | null
  web3: Web3 | null
  contract: any | null
  isLoading: boolean
  isRegistered: boolean
  isAuthenticated: boolean
  userRole: "driver" | "passenger" | null
  driverProfile: any | null
  passengerProfile: any | null
  login: () => void
  logout: () => void
  refreshState: () => Promise<void>
  checkRegistration: (acc?: string, con?: any) => Promise<void>
}

const Web3Context = createContext<Web3ContextType | undefined>(undefined)

export function Web3Provider({ children }: { children: ReactNode }) {
  const { user, login, logout, authenticated, ready } = usePrivy()
  const { wallets } = useWallets()
  
  const [web3, setWeb3] = useState<Web3 | null>(null)
  const [contract, setContract] = useState<any | null>(null)
  const [isRegistered, setIsRegistered] = useState(false)
  const [userRole, setUserRole] = useState<"driver" | "passenger" | null>(null)
  const [driverProfile, setDriverProfile] = useState<any | null>(null)
  const [passengerProfile, setPassengerProfile] = useState<any | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  // Mengunci proses inisialisasi agar tidak terjadi infinite loop
  const initializationRef = useRef(false)

  // 1. FUNGSI PENGECEKAN REGISTRASI (Dibuat independen)
  const checkRegistration = useCallback(async (targetAccount?: string, targetContract?: any) => {
    // Gunakan parameter jika ada, jika tidak gunakan state
    const acc = targetAccount || user?.wallet?.address
    const con = targetContract || contract

    if (!con || !acc) return

    try {
      const [dData, pData] = await Promise.all([
        con.methods.drivers(acc).call().catch(() => null),
        con.methods.passengers(acc).call().catch(() => null)
      ]) as any[]

      if (dData && dData.isRegistered) {
        setIsRegistered(true)
        setUserRole("driver")
        setDriverProfile(dData)
        setPassengerProfile(null)
      } else if (pData && pData.isRegistered) {
        setIsRegistered(true)
        setUserRole("passenger")
        setPassengerProfile(pData)
        setDriverProfile(null)
      } else {
        setIsRegistered(false)
        setUserRole(null)
        setDriverProfile(null)
        setPassengerProfile(null)
      }
    } catch (err) {
      console.error("Error verifying registration:", err)
    }
  }, [user?.wallet?.address, contract])

  // 2. FUNGSI INISIALISASI BLOCKCHAIN
  const initBlockchain = useCallback(async () => {
    // Guard: Berhenti jika syarat tidak terpenuhi atau sedang inisialisasi
    if (!authenticated || wallets.length === 0 || initializationRef.current) return

    initializationRef.current = true
    setIsLoading(true)

    try {
      const wallet = wallets[0]
      const walletProvider = await wallet.getEthereumProvider()
      const web3Instance = new Web3(walletProvider)
      const contractInstance = new web3Instance.eth.Contract(ABI, CONTRACT_ADDRESS)
      
      setWeb3(web3Instance)
      setContract(contractInstance)

      // Langsung cek registrasi dengan instance yang baru dibuat
      await checkRegistration(wallet.address, contractInstance)
    } catch (err) {
      console.error("Blockchain Init Error:", err)
      initializationRef.current = false
    } finally {
      setIsLoading(false)
    }
  }, [authenticated, wallets, checkRegistration])

  // 3. EFFECT UNTUK TRIGGER AWAL
  useEffect(() => {
    if (ready) {
      if (authenticated && !web3) {
        initBlockchain()
      } else if (!authenticated) {
        setIsLoading(false)
      }
    }
  }, [ready, authenticated, web3, initBlockchain])

  const handleLogout = async () => {
    await logout()
    setIsRegistered(false)
    setUserRole(null)
    setDriverProfile(null)
    setPassengerProfile(null)
    setWeb3(null)
    setContract(null)
    initializationRef.current = false // Reset kunci saat logout
    setIsLoading(false)
  }

  return (
    <Web3Context.Provider
      value={{
        account: user?.wallet?.address || null,
        web3,
        contract,
        isLoading: !ready || isLoading,
        isRegistered,
        isAuthenticated: authenticated,
        userRole,
        driverProfile,
        passengerProfile,
        login,
        logout: handleLogout,
        // refreshState sekarang memanggil pengecekan ulang data terbaru
        refreshState: async () => { await checkRegistration() },
        checkRegistration,
      }}
    >
      {children}
    </Web3Context.Provider>
  )
}

export const useWeb3 = () => {
  const context = useContext(Web3Context)
  if (!context) throw new Error("useWeb3 must be used within Web3Provider")
  return context
}