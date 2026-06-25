export default function SummaryCard({ label, amount, color = 'gray' }) {
  const colors = {
    green: 'text-green-600',
    red: 'text-red-600',
    blue: 'text-blue-600',
    gray: 'text-gray-900',
  }

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-5">
      <p className="text-xs font-medium text-gray-500 uppercase tracking-wide">{label}</p>
      <p className={`text-2xl font-bold mt-1 tabular-nums ${colors[color]}`}>
        {Number(amount).toLocaleString('de-DE', { style: 'currency', currency: 'EUR' })}
      </p>
    </div>
  )
}
