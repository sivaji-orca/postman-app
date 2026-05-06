export default function TitleBar(): JSX.Element {
  return (
    <div className="drag-region h-9 bg-pm-bar border-b border-pm-border flex items-center justify-between shrink-0 px-4">
      <span className="text-[11px] text-pm-muted font-medium tracking-wide">Postman Manager</span>
      <div className="no-drag flex gap-2">
        {(['minimize','maximize','close'] as const).map((a) => (
          <button key={a} onClick={() => window.api[a]()}
            className="w-3 h-3 rounded-full opacity-60 hover:opacity-100 transition-opacity"
            style={{ background: a === 'close' ? '#FF5F57' : a === 'maximize' ? '#28C840' : '#FEBC2E' }}
          />
        ))}
      </div>
    </div>
  )
}
