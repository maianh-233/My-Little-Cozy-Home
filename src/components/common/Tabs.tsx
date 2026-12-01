interface Props<K extends string> {
  tabs: { key: K; label: string }[]
  active: K
  onChange: (key: K) => void
}

export function Tabs<K extends string>({ tabs, active, onChange }: Props<K>) {
  return (
    <div role="tablist" className="mb-4 flex flex-wrap gap-2">
      {tabs.map((tab) => (
        <button
          key={tab.key}
          type="button"
          role="tab"
          aria-selected={active === tab.key}
          onClick={() => onChange(tab.key)}
          className={`cursor-pointer rounded-full px-4 py-1.5 text-sm font-extrabold transition focus-visible:outline-3 focus-visible:outline-lavender-deep ${
            active === tab.key ? 'bg-pink-deep text-white shadow-cozy' : 'bg-white text-cocoa ring-2 ring-beige hover:bg-blush'
          }`}
        >
          {tab.label}
        </button>
      ))}
    </div>
  )
}
