import { useState, useEffect } from "react"
import type { HighlightColor } from "@/types/book"
// import '../app/globals.css'; // Adjust path if needed

export function useHighlightTypes() {
  const [types, setTypes] = useState<string[]>(["General", "Fact", "Reflection", "Data"])
  const [newType, setNewType] = useState("")
  const [addingType, setAddingType] = useState(false)
  const [typeColorMap, setTypeColorMap] = useState<Record<string, HighlightColor | undefined>>({
    General: "yellow",
    Fact: "blue",
    Reflection: "purple",
    Data: "green",
  })
  const [clickedType, setClickedType] = useState<string | null>(null)

  // Helper to get type for a highlight color
  const getTypeForColor = (color: HighlightColor): string => {
    const type = Object.keys(typeColorMap).find(t => typeColorMap[t] === color)
    return type || ""
  }

  // Helper to get badge styling for a highlight color
  const getBadgeStyleForColor = (color: HighlightColor) => {
    switch (color) {
      case "yellow":
        return "bg-yellow-200 text-yellow-800 border-yellow-300"
      case "blue":
        return "bg-blue-200 text-blue-800 border-blue-300"
      case "green":
        return "bg-green-200 text-green-800 border-green-300"
      case "purple":
        return "bg-purple-200 text-purple-800 border-purple-300"
      case "red":
        return "bg-red-200 text-red-800 border-red-300"
      default:
        return "bg-gray-100 text-gray-600 border-gray-300"
    }
  }

  // Add a new type
  const handleAddType = () => {
    const trimmed = newType.trim()
    if (trimmed && !types.includes(trimmed)) {
      setTypes([...types, trimmed])
      setNewType("")
    }
  }

  // Remove a type
  const handleRemoveType = (type: string) => {
    setTypes(types.filter((t) => t !== type))
    // Also remove the color assignment for this type
    setTypeColorMap((prev) => {
      const newMap = { ...prev }
      delete newMap[type]
      return newMap
    })
  }

  // Assign color to type
  const handleAssignColor = (type: string, color: HighlightColor) => {
    setTypeColorMap((prev) => {
      const newMap = { ...prev }
      
      // Remove this color from any other type that has it
      Object.keys(newMap).forEach((t) => {
        if (newMap[t] === color) {
          newMap[t] = undefined
        }
      })
      
      // Assign the color to the new type
      newMap[type] = color
      return newMap
    })
  }

  // Close color picker when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as Element
      if (!target.closest('.color-picker-container')) {
        setClickedType(null)
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
    }
  }, [])

  return {
    types,
    newType,
    setNewType,
    addingType,
    setAddingType,
    typeColorMap,
    clickedType,
    setClickedType,
    getTypeForColor,
    getBadgeStyleForColor,
    handleAddType,
    handleRemoveType,
    handleAssignColor,
  }
} 