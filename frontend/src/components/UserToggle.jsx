const options = [
  { value: 'all', label: 'Gesamt' },
  { value: 'marius', label: 'Marius' },
  { value: 'nele', label: 'Nele' },
]

export default function UserToggle({ value, onChange }) {
  return (
    <div className="flex rounded-lg border border-gray-200 overflow-hidden">
      {options.map((o) => (
        <button
          key={o.value}
          onClick={() => onChange(o.value)}
          className={`px-3 py-1.5 text-sm transition-colors ${
            value === o.value
              ? 'bg-blue-600 text-white font-medium'
              : 'text-gray-600 hover:bg-gray-50'
          }`}
        >
          {o.label}
        </button>
      ))}
    </div>
  )
}
