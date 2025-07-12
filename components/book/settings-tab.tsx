import { Badge } from "@/components/ui/badge"
import { Switch } from "@/components/ui/switch"
import type { HighlightColor } from "@/types/book"

const COLOR_OPTIONS: HighlightColor[] = ["yellow", "blue", "green", "red", "purple"]
const COLOR_CLASSES: Record<HighlightColor, string> = {
  yellow: "bg-yellow-400 border-yellow-300",
  blue: "bg-blue-400 border-blue-300",
  green: "bg-green-400 border-green-300",
  red: "bg-red-400 border-red-300",
  purple: "bg-purple-400 border-purple-300",
}

interface SettingsTabProps {
  types: string[]
  newType: string
  setNewType: (value: string) => void
  addingType: boolean
  setAddingType: (value: boolean) => void
  typeColorMap: Record<string, HighlightColor | undefined>
  clickedType: string | null
  setClickedType: (value: string | null) => void
  handleAddType: () => void
  handleRemoveType: (type: string) => void
  handleAssignColor: (type: string, color: HighlightColor) => void
  showHighlightDetails: boolean
  setShowHighlightDetails: (value: boolean) => void
}

export function SettingsTab({
  types,
  newType,
  setNewType,
  addingType,
  setAddingType,
  typeColorMap,
  clickedType,
  setClickedType,
  handleAddType,
  handleRemoveType,
  handleAssignColor,
  showHighlightDetails,
  setShowHighlightDetails,
}: SettingsTabProps) {
  return (
    <div className="max-w-lg mx-auto space-y-6">
      {/* Highlight Types Section */}
      <div className="bg-card rounded-xl shadow p-6">
        <h3 className="font-semibold text-lg mb-4">Highlight Types</h3>
        <div className="flex flex-wrap gap-3 items-center mb-4">
          {types.map((type) => {
            const assignedColor = typeColorMap[type]
            const isClicked = clickedType === type
            return (
              <div
                key={type}
                className="relative color-picker-container"
                onClick={() => setClickedType(isClicked ? null : type)}
              >
                <Badge
                  className={`px-3 py-1 text-xs font-medium flex items-center gap-2 transition-colors border ${
                    assignedColor === "yellow" 
                      ? "bg-yellow-200 text-yellow-800 border-yellow-300"
                      : assignedColor === "blue"
                        ? "bg-blue-200 text-blue-800 border-blue-300"
                        : assignedColor === "green"
                          ? "bg-green-200 text-green-800 border-green-300"
                          : assignedColor === "purple"
                            ? "bg-purple-200 text-purple-800 border-purple-300"
                            : assignedColor === "red"
                              ? "bg-red-200 text-red-800 border-red-300"
                              : "bg-muted text-muted-foreground"
                  }`}
                  style={{ cursor: 'pointer' }}
                >
                  {type}
                  <button
                    type="button"
                    className="ml-1 text-xs text-muted-foreground hover:text-destructive focus:outline-none"
                    onClick={(e) => {
                      e.stopPropagation()
                      handleRemoveType(type)
                    }}
                    aria-label={`Remove ${type}`}
                  >
                    ×
                  </button>
                </Badge>
                {/* Color picker on click */}
                <div
                  className={`absolute left-1/2 -translate-x-1/2 top-full mt-2 flex gap-2 transition-all duration-200 z-10 ${
                    isClicked ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
                  }`}
                >
                  {COLOR_OPTIONS.map((color) => (
                    <button
                      key={color}
                      type="button"
                      className={`w-6 h-6 rounded-full border-2 border-white shadow transition-transform hover:scale-110 focus:outline-none ${COLOR_CLASSES[color]} ${assignedColor === color ? 'ring-2 ring-accent' : ''}`}
                      onClick={(e) => {
                        e.stopPropagation()
                        handleAssignColor(type, color)
                      }}
                    />
                  ))}
                </div>
              </div>
            )
          })}
          {/* Add type badge/input */}
          {addingType ? (
            <input
              autoFocus
              className="px-3 py-1 text-xs font-medium rounded-full border bg-background focus:outline-none focus:ring-2 focus:ring-accent"
              style={{ minWidth: 80, maxWidth: 160 }}
              value={newType}
              onChange={e => setNewType(e.target.value)}
              onBlur={() => {
                handleAddType()
                setAddingType(false)
              }}
              onKeyDown={e => {
                if (e.key === 'Enter') {
                  handleAddType()
                  setAddingType(false)
                } else if (e.key === 'Escape') {
                  setAddingType(false)
                  setNewType("")
                }
              }}
            />
          ) : (
            <Badge
              className="px-3 py-1 text-xs font-medium cursor-pointer bg-muted text-muted-foreground hover:bg-accent/10 border border-dashed border-accent"
              onClick={() => setAddingType(true)}
            >
              + add type
            </Badge>
          )}
        </div>
      </div>

      {/* Display Settings Section */}
      <div className="bg-card rounded-xl shadow p-6">
        <h3 className="font-semibold text-lg mb-4">Display Settings</h3>
        <div className="flex items-center justify-between">
          <div>
            <p className="font-medium text-sm">Show highlight details</p>
            <p className="text-xs text-muted-foreground">Display chapter and page numbers</p>
          </div>
          <Switch
            checked={showHighlightDetails}
            onCheckedChange={setShowHighlightDetails}
          />
        </div>
      </div>
    </div>
  )
} 