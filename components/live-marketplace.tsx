"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { useToast } from "@/hooks/use-toast"
import { MapPin, User, BarChart3, TrendingUp, Clock, DollarSign } from "lucide-react"

interface Ride {
  id: string
  from: string
  to: string
  distance: string
  price: string
  driver?: {
    name: string
    rating: number
    totalRides: number
  }
  passenger?: {
    name: string
    rating: number
  }
  status: "requested" | "funded" | "accepted" | "completed"
  timestamp: string
}

export const LiveMarketplace = () => {
  const { toast } = useToast()
  const [rides, setRides] = useState<Ride[]>([])
  const [selectedRide, setSelectedRide] = useState<Ride | null>(null)

  // Simulate real-time ride updates
  useEffect(() => {
    const generateMockRides = () => {
      const statuses = ["requested", "funded", "accepted", "completed"] as const
      const locations = [
        { from: "Downtown Plaza", to: "Airport Terminal" },
        { from: "Central Station", to: "Tech Park" },
        { from: "Harbor District", to: "Business District" },
        { from: "University Campus", to: "Shopping Mall" },
        { from: "Market Street", to: "Convention Center" },
      ]

      return locations.map((loc, i) => ({
        id: `ride-${i}`,
        from: loc.from,
        to: loc.to,
        distance: (2 + i * 1.5).toFixed(1),
        price: (0.02 * (2 + i * 1.5)).toFixed(4),
        driver:
          statuses[i] !== "requested"
            ? {
                name: `Driver ${i + 1}`,
                rating: 4.8 + Math.random() * 0.2,
                totalRides: 150 + i * 50,
              }
            : undefined,
        passenger:
          statuses[i] === "completed"
            ? {
                name: `Passenger ${i + 1}`,
                rating: 4.9 + Math.random() * 0.1,
              }
            : undefined,
        status: statuses[i % statuses.length],
        timestamp: new Date(Date.now() - i * 60000).toLocaleTimeString(),
      }))
    }

    setRides(generateMockRides())

    // Simulate real-time updates
    const interval = setInterval(() => {
      setRides((prev) =>
        prev.map((ride) => {
          if (ride.status === "requested") return { ...ride, status: "funded" }
          if (ride.status === "funded") return { ...ride, status: "accepted" }
          if (ride.status === "accepted") return { ...ride, status: "completed" }
          return ride
        }),
      )
    }, 15000)

    return () => clearInterval(interval)
  }, [])

  const getStatusColor = (status: Ride["status"]) => {
    switch (status) {
      case "requested":
        return "bg-blue-500/20 text-blue-300 border-blue-500/30"
      case "funded":
        return "bg-yellow-500/20 text-yellow-300 border-yellow-500/30"
      case "accepted":
        return "bg-cyan-500/20 text-cyan-300 border-cyan-500/30"
      case "completed":
        return "bg-secondary/20 text-secondary border-secondary/30"
      default:
        return "bg-slate-500/20 text-slate-300 border-slate-500/30"
    }
  }

  const getStatusLabel = (status: Ride["status"]) => {
    return status.charAt(0).toUpperCase() + status.slice(1)
  }

  const handleAction = (ride: Ride, action: string) => {
    toast({
      title: `Action: ${action}`,
      description: `Ride from ${ride.from} to ${ride.to}`,
    })
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-bold mb-2">Live Marketplace</h2>
        <p className="text-muted-foreground">Real-time ride requests and smart contract workflow</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="glass border-border">
          <CardContent className="pt-6">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-xs text-muted-foreground uppercase tracking-wide mb-1">Active Rides</p>
                <p className="text-2xl font-bold">{rides.length}</p>
              </div>
              <BarChart3 className="w-5 h-5 text-primary" />
            </div>
          </CardContent>
        </Card>

        <Card className="glass border-border">
          <CardContent className="pt-6">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-xs text-muted-foreground uppercase tracking-wide mb-1">Total Value</p>
                <p className="text-2xl font-bold">
                  {rides.reduce((sum, ride) => sum + Number.parseFloat(ride.price), 0).toFixed(2)} ETH
                </p>
              </div>
              <DollarSign className="w-5 h-5 text-secondary" />
            </div>
          </CardContent>
        </Card>

        <Card className="glass border-border">
          <CardContent className="pt-6">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-xs text-muted-foreground uppercase tracking-wide mb-1">Requested</p>
                <p className="text-2xl font-bold">{rides.filter((r) => r.status === "requested").length}</p>
              </div>
              <Clock className="w-5 h-5 text-blue-400" />
            </div>
          </CardContent>
        </Card>

        <Card className="glass border-border">
          <CardContent className="pt-6">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-xs text-muted-foreground uppercase tracking-wide mb-1">Completed</p>
                <p className="text-2xl font-bold">{rides.filter((r) => r.status === "completed").length}</p>
              </div>
              <TrendingUp className="w-5 h-5 text-secondary" />
            </div>
          </CardContent>
        </Card>
      </div>

      <Card className="glass border-border">
        <CardHeader>
          <CardTitle>Available Rides</CardTitle>
          <CardDescription>Live marketplace with real-time smart contract updates</CardDescription>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="all" className="w-full">
            <TabsList className="grid w-full grid-cols-5 bg-card/50 border border-border">
              <TabsTrigger value="all">All</TabsTrigger>
              <TabsTrigger value="requested">Requested</TabsTrigger>
              <TabsTrigger value="funded">Funded</TabsTrigger>
              <TabsTrigger value="accepted">Accepted</TabsTrigger>
              <TabsTrigger value="completed">Completed</TabsTrigger>
            </TabsList>

            <TabsContent value="all" className="space-y-3 mt-4">
              {rides.map((ride) => (
                <RideCard
                  key={ride.id}
                  ride={ride}
                  onSelect={setSelectedRide}
                  onAction={handleAction}
                  getStatusColor={getStatusColor}
                  getStatusLabel={getStatusLabel}
                />
              ))}
            </TabsContent>

            {["requested", "funded", "accepted", "completed"].map((status) => (
              <TabsContent key={status} value={status} className="space-y-3 mt-4">
                {rides
                  .filter((r) => r.status === status)
                  .map((ride) => (
                    <RideCard
                      key={ride.id}
                      ride={ride}
                      onSelect={setSelectedRide}
                      onAction={handleAction}
                      getStatusColor={getStatusColor}
                      getStatusLabel={getStatusLabel}
                    />
                  ))}
              </TabsContent>
            ))}
          </Tabs>
        </CardContent>
      </Card>

      {selectedRide && (
        <Card className="glass border-border lg:sticky lg:bottom-0 bg-card/60">
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <span>Ride Details</span>
              <button onClick={() => setSelectedRide(null)} className="text-muted-foreground hover:text-foreground">
                ✕
              </button>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <RideDetailView ride={selectedRide} onAction={handleAction} />
          </CardContent>
        </Card>
      )}
    </div>
  )
}

interface RideCardProps {
  ride: Ride
  onSelect: (ride: Ride) => void
  onAction: (ride: Ride, action: string) => void
  getStatusColor: (status: Ride["status"]) => string
  getStatusLabel: (status: Ride["status"]) => string
}

const RideCard = ({ ride, onSelect, onAction, getStatusColor, getStatusLabel }: RideCardProps) => (
  <div
    onClick={() => onSelect(ride)}
    className="p-4 rounded-lg bg-card/50 border border-border/50 hover:border-primary/50 transition-colors cursor-pointer"
  >
    <div className="flex items-start justify-between gap-4 mb-3">
      <div className="flex-1">
        <div className="flex items-center gap-2 mb-2">
          <MapPin className="w-4 h-4 text-primary" />
          <p className="font-semibold text-sm">{ride.from}</p>
        </div>
        <div className="flex items-center gap-2 ml-6 mb-2">
          <span className="text-xs text-muted-foreground">→</span>
          <p className="text-sm text-muted-foreground">{ride.to}</p>
        </div>
      </div>
      <Badge className={`border ${getStatusColor(ride.status)}`}>{getStatusLabel(ride.status)}</Badge>
    </div>

    <div className="flex items-center justify-between text-xs text-muted-foreground pt-3 border-t border-border/30">
      <div className="space-x-4">
        <span>Distance: {ride.distance} km</span>
        <span>Price: {ride.price} ETH</span>
      </div>
      <span>{ride.timestamp}</span>
    </div>
  </div>
)

interface RideDetailViewProps {
  ride: Ride
  onAction: (ride: Ride, action: string) => void
}

const RideDetailView = ({ ride, onAction }: RideDetailViewProps) => (
  <div className="space-y-6">
    <div className="grid grid-cols-2 gap-6">
      <div>
        <p className="text-xs text-muted-foreground uppercase mb-2">From</p>
        <p className="text-lg font-semibold">{ride.from}</p>
      </div>
      <div>
        <p className="text-xs text-muted-foreground uppercase mb-2">To</p>
        <p className="text-lg font-semibold">{ride.to}</p>
      </div>

      <div>
        <p className="text-xs text-muted-foreground uppercase mb-2">Distance</p>
        <p className="text-lg font-semibold">{ride.distance} km</p>
      </div>
      <div>
        <p className="text-xs text-muted-foreground uppercase mb-2">Price (Escrow)</p>
        <p className="text-lg font-semibold text-secondary">{ride.price} ETH</p>
      </div>
    </div>

    {ride.driver && (
      <div className="p-4 rounded-lg bg-card/50 border border-border/30">
        <div className="flex items-start gap-3 mb-3">
          <User className="w-5 h-5 text-primary flex-shrink-0" />
          <div>
            <p className="font-semibold">{ride.driver.name}</p>
            <p className="text-sm text-muted-foreground">
              ★ {ride.driver.rating.toFixed(1)} · {ride.driver.totalRides} rides
            </p>
          </div>
        </div>
      </div>
    )}

    <div className="flex gap-3">
      {ride.status === "requested" && (
        <>
          <Button className="flex-1 bg-secondary hover:bg-secondary/90" onClick={() => onAction(ride, "Accept Ride")}>
            Accept Ride
          </Button>
          <Button
            className="flex-1 bg-transparent border border-border hover:bg-card"
            onClick={() => onAction(ride, "Decline")}
          >
            Decline
          </Button>
        </>
      )}
      {ride.status === "funded" && (
        <Button className="w-full bg-secondary hover:bg-secondary/90" onClick={() => onAction(ride, "Complete Ride")}>
          Mark as Arrived
        </Button>
      )}
      {ride.status === "accepted" && (
        <>
          <Button className="flex-1 bg-secondary hover:bg-secondary/90" onClick={() => onAction(ride, "Complete Ride")}>
            Complete Ride
          </Button>
          <Button
            className="flex-1 bg-transparent border border-border hover:bg-card"
            onClick={() => onAction(ride, "Confirm Arrival")}
          >
            Confirm Arrival
          </Button>
        </>
      )}
      {ride.status === "completed" && (
        <Button disabled className="w-full bg-secondary/50">
          Ride Completed
        </Button>
      )}
    </div>
  </div>
)
