"use client"

interface TableData {
  id: string
  number: number
  capacity: number
  status: string
}

interface TableGridProps {
  tables: TableData[]
  selectedId: string | null
  onSelect: (table: TableData) => void
}

export function TableGrid({ tables, selectedId, onSelect }: TableGridProps) {
  return (
    <div className="grid grid-cols-4 gap-3 sm:grid-cols-5 md:grid-cols-6 lg:grid-cols-8">
      {tables.map((table) => {
        const available = table.status === "available"
        const selected = table.id === selectedId
        return (
          <button
            key={table.id}
            disabled={!available}
            onClick={() => onSelect(table)}
            className={`flex flex-col items-center justify-center rounded-xl border p-4 transition-all ${
              selected
                ? "border-amber-500 bg-amber-500/20 ring-2 ring-amber-500"
                : available
                ? "border-zinc-800 bg-zinc-900/50 hover:border-amber-500/50 hover:bg-zinc-900 active:scale-[0.97]"
                : "border-zinc-800/50 bg-zinc-900/20 opacity-40 cursor-not-allowed"
            }`}
          >
            <span className={`text-lg font-bold ${selected ? "text-amber-500" : available ? "text-white" : "text-zinc-600"}`}>
              T{table.number}
            </span>
            <span className={`text-xs ${selected ? "text-amber-400" : "text-zinc-500"}`}>
              {table.capacity} seats
            </span>
            {!available && (
              <span className="mt-1 text-[10px] font-medium text-red-400">Occupied</span>
            )}
          </button>
        )
      })}
    </div>
  )
}
