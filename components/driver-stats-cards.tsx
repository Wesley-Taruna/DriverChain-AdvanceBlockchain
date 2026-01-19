"use client"

import { Card, CardContent } from "@/components/ui/card"
import { TrendingUp, DollarSign, Star, Zap } from "lucide-react"

interface DriverStatsCardsProps {
  stats: {
    totalRides: number
    earnings: string // Nilai ETH dalam format string dari Web3
    rating: number
  }
}

export const DriverStatsCards = ({ stats }: DriverStatsCardsProps) => {
  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
      {/* Total Rides Card */}
      <Card className="glass border-border/40 shadow-xl overflow-hidden relative group">
        <div className="absolute top-0 right-0 p-3 opacity-10 group-hover:opacity-20 transition-opacity">
          <TrendingUp className="w-12 h-12 text-primary" />
        </div>
        <CardContent className="pt-6 relative z-10">
          <div className="flex flex-col">
            <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-[0.2em] mb-1">
              On-Chain Rides
            </p>
            <div className="flex items-baseline gap-2">
              <p className="text-3xl font-black italic tracking-tighter">{stats.totalRides}</p>
              <Zap className="w-4 h-4 text-primary animate-pulse" />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Earnings Card */}
      <Card className="glass border-border/40 shadow-xl overflow-hidden relative group">
        <div className="absolute top-0 right-0 p-3 opacity-10 group-hover:opacity-20 transition-opacity">
          <DollarSign className="w-12 h-12 text-secondary" />
        </div>
        <CardContent className="pt-6 relative z-10">
          <div className="flex flex-col">
            <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-[0.2em] mb-1">
              Total Earnings
            </p>
            <div className="flex items-baseline gap-1">
              <p className="text-3xl font-black italic tracking-tighter text-secondary">
                {stats.earnings}
              </p>
              <span className="text-sm font-bold opacity-60">ETH</span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Rating Card */}
      <Card className="glass border-border/40 shadow-xl overflow-hidden relative group">
        <div className="absolute top-0 right-0 p-3 opacity-10 group-hover:opacity-20 transition-opacity">
          <Star className="w-12 h-12 text-warning" />
        </div>
        <CardContent className="pt-6 relative z-10">
          <div className="flex flex-col">
            <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-[0.2em] mb-1">
              Driver Rating
            </p>
            <div className="flex items-center gap-2">
              <p className="text-3xl font-black italic tracking-tighter">
                {stats.rating.toFixed(1)}
              </p>
              <div className="flex gap-0.5">
                {[...Array(5)].map((_, i) => (
                  <Star 
                    key={i} 
                    className={`w-3 h-3 ${i < Math.floor(stats.rating) ? 'fill-warning text-warning' : 'text-muted-foreground opacity-30'}`} 
                  />
                ))}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}