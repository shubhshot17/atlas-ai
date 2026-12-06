import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Button, Container } from '@/components/ui';
import { appEnv } from '@/config/env';
import { paths } from '@/router/paths';

const inputClass =
  'h-12 w-full rounded-panel border border-[var(--atlas-border)] bg-[var(--atlas-bg)] px-4 text-base ' +
  'text-[var(--atlas-text)] placeholder:text-[var(--atlas-muted)] ' +
  'hover:border-atlas-ocean-400 focus:outline-2 focus:outline-offset-0 focus:outline-atlas-horizon-500';

/**
 * Homepage hero: headline, one-paragraph value explanation, a destination
 * search that hands off to the Explore page, and the primary "Plan my trip"
 * call to action.
 *
 * Kept deliberately sparse — no background imagery or decorative layers — so
 * the search field and CTA carry the page.
 */
export function Hero() {
  const [destination, setDestination] = useState('');
  const navigate = useNavigate();

  // The catalogue lives on Explore and already reads `?q=`, so the hero search
  // hands its term over as a real navigation target rather than a no-op.
  const search = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const query = destination.trim();
    navigate(query ? `${paths.explore}?q=${encodeURIComponent(query)}` : paths.explore);
  };

  return (
    <section
      aria-labelledby="hero-heading"
      className="relative overflow-hidden border-b border-[var(--atlas-border)] bg-[linear-gradient(135deg,var(--atlas-bg)_0%,#edf7ff_68%,#e7fbff_100%)]"
    >
      <div
        aria-hidden="true"
        className="absolute -top-24 right-[-8rem] h-80 w-80 rounded-full bg-atlas-horizon-300/20 blur-3xl"
      />
      <Container className="relative grid items-center gap-10 pt-16 pb-14 md:pt-20 md:pb-16 lg:grid-cols-[minmax(0,1.15fr)_minmax(320px,.85fr)] lg:pt-24 lg:pb-20">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold tracking-widest text-[var(--atlas-accent)] uppercase">
            {appEnv.name}
          </p>

          {/*
            `leading-[1.15]` (1.1 from `md`) plus `pb-[0.12em]`: the fallback
            display face paints taller than its line box, so at 1.1 the 60px
            headline's content box was 132px while the ink needed ~139px and the
            "g" / "y" descenders sat on the boundary. The padding gives that ink
            room; `text-balance` splits the 6ch longest word ("Intelligently")
            onto its own line, so no line can overflow the gutter at 320px.
          */}
          <h1
            id="hero-heading"
            className="mt-3 pb-[0.12em] font-display text-4xl leading-[1.12] font-semibold tracking-tight text-balance md:text-5xl lg:text-6xl"
          >
            Your World. Intelligently Explored.
          </h1>

          <p className="mt-5 max-w-xl text-base text-pretty text-[var(--atlas-muted)] md:text-lg">
            {appEnv.name} is being built to turn a destination and a few dates into a practical
            itinerary — places worth seeing, a day-by-day plan, and a budget you can actually
            keep.
          </p>
        </div>

        <form onSubmit={search} role="search" className="mt-8 max-w-xl">
          <label htmlFor="hero-destination" className="sr-only">
            Search destinations
          </label>
          <div className="flex flex-col gap-2 sm:flex-row">
            <input
              id="hero-destination"
              type="search"
              autoComplete="off"
              placeholder="Where do you want to go?"
              value={destination}
              onChange={(event) => setDestination(event.target.value)}
              className={inputClass}
            />
            <Button type="submit" size="lg" className="h-12 shrink-0">
              Search
            </Button>
          </div>
        </form>

        <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-3">
          <Link to={paths.planTrip} className="inline-flex rounded-panel">
            <Button size="lg">Plan my trip</Button>
          </Link>
          <Link
            to={paths.explore}
            className="rounded-panel text-sm font-medium text-[var(--atlas-muted)] underline-offset-4 hover:text-[var(--atlas-text)] hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-atlas-horizon-600"
          >
            Browse destinations
          </Link>
        </div>

        <div
          aria-label="Trip planning preview"
          className="relative hidden min-h-[360px] lg:block"
        >
          <div className="absolute top-2 right-0 h-[330px] w-[310px] rotate-2 rounded-[2rem] border border-white/80 bg-white/75 p-5 shadow-[0_32px_70px_-28px_rgba(14,116,144,.42)] backdrop-blur-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[.16em] text-atlas-horizon-700">
                  Next escape
                </p>
                <p className="mt-1 font-display text-lg font-semibold text-[var(--atlas-text)]">
                  Swiss Alps
                </p>
              </div>
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-atlas-horizon-100 text-atlas-horizon-700">
                <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                  <path d="M12 21s7-5.2 7-12a7 7 0 1 0-14 0c0 6.8 7 12 7 12Z" />
                  <circle cx="12" cy="9" r="2" />
                </svg>
              </span>
            </div>

            <div className="mt-5 h-36 overflow-hidden rounded-[1.25rem] bg-[linear-gradient(145deg,#dff5ff_0%,#bde9f5_55%,#91c8de_100%)] p-4">
              <svg viewBox="0 0 260 150" className="h-full w-full" fill="none" aria-hidden="true">
                <path d="M-10 118C36 78 64 130 105 86c38-41 69 2 96-28 23-25 44-16 72-39" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".9" />
                <path d="M-10 118C36 78 64 130 105 86c38-41 69 2 96-28 23-25 44-16 72-39" stroke="#0891b2" stroke-width="2" stroke-dasharray="7 8" stroke-linecap="round" />
                <circle cx="105" cy="86" r="7" fill="#fff" stroke="#0891b2" stroke-width="3" />
                <circle cx="201" cy="58" r="7" fill="#fff" stroke="#0891b2" stroke-width="3" />
              </svg>
            </div>

            <div className="mt-4 grid grid-cols-3 gap-2">
              <div className="rounded-xl border border-atlas-ocean-100 bg-atlas-ocean-50/80 px-3 py-2">
                <p className="text-[10px] uppercase tracking-wider text-[var(--atlas-muted)]">Days</p>
                <p className="mt-0.5 text-sm font-semibold text-[var(--atlas-text)]">5</p>
              </div>
              <div className="rounded-xl border border-atlas-ocean-100 bg-atlas-ocean-50/80 px-3 py-2">
                <p className="text-[10px] uppercase tracking-wider text-[var(--atlas-muted)]">Stops</p>
                <p className="mt-0.5 text-sm font-semibold text-[var(--atlas-text)]">8</p>
              </div>
              <div className="rounded-xl border border-atlas-ocean-100 bg-atlas-ocean-50/80 px-3 py-2">
                <p className="text-[10px] uppercase tracking-wider text-[var(--atlas-muted)]">Budget</p>
                <p className="mt-0.5 text-sm font-semibold text-[var(--atlas-text)]">Ready</p>
              </div>
            </div>
          </div>

          <div className="absolute bottom-0 left-0 w-44 rotate-[-3deg] rounded-2xl border border-white/90 bg-white p-3 shadow-[0_20px_50px_-24px_rgba(14,116,144,.5)]">
            <p className="text-[10px] font-semibold uppercase tracking-wider text-[var(--atlas-muted)]">Day one</p>
            <p className="mt-1 text-sm font-semibold text-[var(--atlas-text)]">Lake Brienz</p>
            <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-atlas-ocean-100">
              <div className="h-full w-3/4 rounded-full bg-atlas-horizon-400" />
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
