export interface Book {
  id: string
  title: string
  author: string
  status: "reading" | "completed" | "want-to-read"
  rating?: number
  date_added: string
}

export interface Highlight {
  id: string
  book_id: string
  text: string
  note?: string
  page_number?: number
  chapter?: string
  date_created: string
  color: "yellow" | "blue" | "green" | "red" | "purple"
  parent_id?: string | null
  child_ids?: string[]
}

export interface AIInsight {
  id: string
  title: string
  content: string
  date_generated: string
}

export type HighlightColor = Highlight["color"] 