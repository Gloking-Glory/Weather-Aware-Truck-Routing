
export function DashboardHeader() {
  return (
    <header className="border-b border-border bg-surface">
      <div className="mx-auto flex h-16 max-w-[1600px] items-center justify-between px-5 sm:px-8">
        <div className="flex items-center gap-3">
          <div className="flex size-9 items-center justify-center rounded-lg bg-primary text-sm font-bold text-white">
            WR
          </div>

          <div>
            <p className="text-sm font-semibold tracking-tight">
              WeatherRoute
            </p>
            <p className="text-xs text-muted">
              Truck Routing Intelligence
            </p>
          </div>
        </div>

        <div className="hidden items-center gap-2 sm:flex">
          <span className="size-2 rounded-full bg-emerald-500" />
          <span className="text-xs font-medium text-muted">
            Weather Monitoring
          </span>
        </div>
      </div>
    </header>
  );
}
