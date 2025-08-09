import { Card, CardContent } from "@/components/ui/card"
import type { LucideIcon } from "lucide-react"

interface StatsCardProps {
  icon: LucideIcon
  value: number
  label: string
  color: string
}

export default function StatsCard({ icon: Icon, value, label, color }: StatsCardProps) {
  return (
    <Card>
      <CardContent className="p-4">
        <div className="flex items-center">
          <Icon className={`w-5 h-5 mr-3 ${color}`} />
          <div>
            <p className="text-xl font-medium text-foreground">{value}</p>
            <p className="text-sm text-muted-foreground">{label}</p>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
