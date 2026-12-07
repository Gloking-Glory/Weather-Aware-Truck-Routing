import { DashboardHeader } from "../components/layout/dashboard_header";

export default function Home() {
  return (
    <div className="flex min-h-screen flex-col">
      <DashboardHeader />

      <main className="mx-auto w-full max-w-[1600px] flex-1 px-5 py-8 sm:px-8">
        <section className="mb-8">
          <p className="mb-2 text-sm font-medium text-primary">
            ROUTE PLANNING
          </p>

          <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
            Weather-aware truck routing
          </h1>

          <p className="mt-2 max-w-2xl text-sm leading-6 text-muted">
            Analyse alternative routes using weather forecasts, truck load
            weight and estimated travel conditions.
          </p>
        </section>

        <section className="grid gap-6 lg:grid-cols-12">
          <div className="rounded-xl border border-border bg-surface p-6 lg:col-span-4">
            <h2 className="text-base font-semibold">
              Plan your journey
            </h2>

            <p className="mt-2 text-sm text-muted">
              Route configuration will be available here.
            </p>
          </div>

          <div className="flex min-h-[420px] flex-col rounded-xl border border-border bg-surface p-6 lg:col-span-8">
            <h2 className="text-base font-semibold">
              Route overview
            </h2>

            <div className="flex flex-1 items-center justify-center">
              <p className="text-sm text-muted">
                Your route analysis will appear here.
              </p>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
