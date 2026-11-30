import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Badge, Button, Card, CardBody, CardTitle, EmptyState, LoadingSpinner } from '@/components/ui';
import { PageShell } from '@/components/layout/PageShell';
import { paths } from '@/router/paths';
import { api, type Trip } from '@/lib/api';

/**
 * Placeholder trip dashboard. Requires authentication once auth exists; for now
 * it renders the signed-out empty state.
 */
export function DashboardPage() {
  const [trips,setTrips] = useState<Trip[]>([]);
  const [loading,setLoading] = useState(true);
  const [error,setError] = useState('');
  const load = () => { setLoading(true); setError(''); api.trips().then(r=>setTrips(r.data)).catch(e=>setError(e.message)).finally(()=>setLoading(false)); };
  useEffect(load,[]);
  const remove = async (id:string) => {
    if (!window.confirm('Delete this trip?')) return;
    await api.deleteTrip(id).catch(e=>setError(e.message));
    load();
  };
  if (loading) return <PageShell eyebrow="Your trips" title="Dashboard" description="Loading your saved trips."><LoadingSpinner label="Loading trips" /></PageShell>;
  return (
    <PageShell
      eyebrow="Your trips"
      title="Dashboard"
      description="Your upcoming trips, itineraries, and budgets in one place."
    >
      {error && <p role="alert" className="mb-5 text-sm text-atlas-sunset-500">{error}</p>}
      {trips.length ? <><div className="mb-5"><Link to={paths.planTrip}><Button>Plan another trip</Button></Link></div><div className="grid gap-4 md:grid-cols-2">{trips.map(trip=><Card key={trip.id}>
        <div className="flex items-start justify-between gap-3"><div><CardTitle>{trip.name}</CardTitle><p className="mt-1 text-sm">{trip.destinationName}</p></div><Badge variant="accent">{trip.status}</Badge></div>
        {(() => {
          const spent=(trip.expenses ?? []).reduce((total,expense)=>total+expense.amount,0);
          const limit=trip.budgetLimit ?? trip.budgetEstimate;
          const currency=trip.currency ?? 'USD';
          return <CardBody className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div><span className="block text-xs">Dates</span><strong className="text-[var(--atlas-text)]">{trip.startDate} to {trip.endDate}</strong></div>
            <div><span className="block text-xs">Travelers</span><strong className="text-[var(--atlas-text)]">{trip.travelers}</strong></div>
            <div><span className="block text-xs">Spent</span><strong className="text-[var(--atlas-text)]">{currency} {spent.toLocaleString()}</strong></div>
            <div><span className="block text-xs">Remaining</span><strong className={limit-spent<0?'text-atlas-sunset-500':'text-[var(--atlas-text)]'}>{currency} {Math.max(0,limit-spent).toLocaleString()}</strong></div>
          </CardBody>;
        })()}
        <div className="mt-5 flex gap-2"><Link to={`${paths.planTrip}?trip=${trip.id}`}><Button variant="secondary" size="sm">Continue planning</Button></Link><Button variant="danger" size="sm" onClick={()=>remove(trip.id)}>Delete</Button></div>
      </Card>)}</div></> : <EmptyState icon="✈️" title="No trips yet" description="Create a trip and it will appear here with dates, travelers, and an estimate." action={<Link to={paths.planTrip}><Button>Create your first trip</Button></Link>} />}
    </PageShell>
  );
}
