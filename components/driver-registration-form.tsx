"use client"

import type React from "react"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { useToast } from "@/hooks/use-toast"

interface DriverRegistrationFormProps {
  onSubmit: (data: any) => void
  isRegistered: boolean
}

export const DriverRegistrationForm = ({ onSubmit, isRegistered }: DriverRegistrationFormProps) => {
  const { toast } = useToast()
  const [isLoading, setIsLoading] = useState(false)
  const [formData, setFormData] = useState({
    name: "",
    plateNumber: "",
    vehicleType: "sedan",
    baseFare: "0.01",
  })

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!formData.name || !formData.plateNumber) {
      toast({ title: "Error", description: "Please fill all required fields", variant: "destructive" })
      return
    }

    setIsLoading(true)
    await new Promise((resolve) => setTimeout(resolve, 1000))

    onSubmit(formData)
    setIsLoading(false)
  }

  if (isRegistered) {
    return (
      <div className="p-4 bg-secondary/10 border border-secondary/30 rounded-lg text-sm">
        <p className="text-secondary font-medium">Your driver profile is registered and active</p>
      </div>
    )
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="text-sm font-medium text-foreground block mb-2">Driver Name *</label>
        <input
          type="text"
          name="name"
          value={formData.name}
          onChange={handleChange}
          placeholder="John Doe"
          className="w-full px-3 py-2 rounded-lg bg-input border border-border text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50"
        />
      </div>

      <div>
        <label className="text-sm font-medium text-foreground block mb-2">License Plate *</label>
        <input
          type="text"
          name="plateNumber"
          value={formData.plateNumber}
          onChange={handleChange}
          placeholder="ABC123"
          className="w-full px-3 py-2 rounded-lg bg-input border border-border text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50"
        />
      </div>

      <div>
        <label className="text-sm font-medium text-foreground block mb-2">Vehicle Type</label>
        <select
          name="vehicleType"
          value={formData.vehicleType}
          onChange={handleChange}
          className="w-full px-3 py-2 rounded-lg bg-input border border-border text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50"
        >
          <option value="sedan">Sedan</option>
          <option value="suv">SUV</option>
          <option value="van">Van</option>
          <option value="premium">Premium</option>
        </select>
      </div>

      <div>
        <label className="text-sm font-medium text-foreground block mb-2">Base Fare (ETH)</label>
        <input
          type="number"
          name="baseFare"
          value={formData.baseFare}
          onChange={handleChange}
          step="0.001"
          placeholder="0.01"
          className="w-full px-3 py-2 rounded-lg bg-input border border-border text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50"
        />
      </div>

      <Button type="submit" disabled={isLoading} className="w-full bg-primary hover:bg-primary/90">
        {isLoading ? "Registering..." : "Register as Driver"}
      </Button>
    </form>
  )
}
