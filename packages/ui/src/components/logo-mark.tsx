export function LogoMark({ compact = false }: { compact?: boolean }) {
  return (
    <div className="flex items-center gap-3">
      <div className="relative h-9 w-7 overflow-hidden rounded-[3px] bg-moss">
        <div className="absolute left-2 top-1 h-7 w-3 rounded-[2px] bg-paper" />
        <div className="absolute bottom-0 right-0 h-7 w-2 bg-teal-300" />
      </div>
      {!compact && (
        <div className="leading-none">
          <div className="text-xl font-semibold text-ink">OpenAlley</div>
          <div className="text-sm font-medium text-moss">Skill Market</div>
        </div>
      )}
    </div>
  );
}
