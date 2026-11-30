import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Button, Input, LoadingSpinner } from '@/components/ui';
import { PageShell } from '@/components/layout/PageShell';
import { api, type Destination } from '@/lib/api';
import { paths } from '@/router/paths';

/** Placeholder trip builder. Replaced by the itinerary editor. */
export function PlanTripPage() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const [destinations,setDestinations] = useState<Destination[]>([]);
  const [loading,setLoading] = useState(true);
  const [saving,setSaving] = useState(false);
  const [error,setError] = useState('');
  const [name,setName] = useState('');
  const [destinationId,setDestinationId] = useState(params.get('destination') ?? '');
  const [startDate,setStartDate] = useState('');
  const [endDate,setEndDate] = useState('');
  const [travelers,setTravelers] = useState(2);
  useEffect(()=>{api.destinations().then(r=>setDestinations(r.data)).finally(()=>setLoading(false));},[]);
  const submit = async (event:React.FormEvent) => {
    event.preventDefault();
    setError('');
    if (!destinationId || !startDate || !endDate || endDate <= startDate) { setError('Choose a destination and a valid date range.'); return; }
    setSaving(true);
    try {
      await api.createTrip({destinationId,name:name.trim() || undefined,startDate,endDate,travelers,pace:'balanced',interests:[]});
      navigate(paths.dashboard);
    } catch(e) { setError(e instanceof Error ? e.message : 'Could not create the trip.'); }
    finally { setSaving(false); }
  };
  if (loading) return <PageShell eyebrow="Plan" title="Preparing trip planner" description=""><LoadingSpinner label="Loading destinations" /></PageShell>;
  return (
    <PageShell
      eyebrow="Plan"
      title="Plan a trip"
      description="Pick a destination and dates, then build your itinerary day by day."
    >
      <form onSubmit={submit} className="grid max-w-3xl gap-5 md:grid-cols-2">
        <Input label="Trip name" value={name} onChange={e=>setName(e.target.value)} placeholder="Kyoto in spring" className="md:col-span-2" />
        <div className="flex flex-col gap-1.5"><label htmlFor="destination" className="text-sm font-medium">Destination</label><select id="destination" value={destinationId} onChange={e=>setDestinationId(e.target.value)} className="h-10 rounded-panel border border-[var(--atlas-border)] bg-[var(--atlas-bg)] px-3"><option value="">Choose a place</option>{destinations.map(d=><option key={d.id} value={d.id}>{d.name}, {d.country}</option>)}</select></div>
        <Input label="Travelers" type="number" min={1} max={20} value={travelers} onChange={e=>setTravelers(Number(e.target.value))} />
        <Input label="Start date" type="date" value={startDate} onChange={e=>setStartDate(e.target.value)} />
        <Input label="End date" type="date" value={endDate} onChange={e=>setEndDate(e.target.value)} />
        {error && <p role="alert" className="text-sm text-atlas-sunset-500 md:col-span-2">{error}</p>}
        <div className="md:col-span-2"><Button type="submit" size="lg" loading={saving}>Create trip</Button></div>
      </form>
    </PageShell>
  );
}
