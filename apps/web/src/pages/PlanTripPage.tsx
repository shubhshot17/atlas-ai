import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Button, Input, LoadingSpinner } from '@/components/ui';
import { PageShell } from '@/components/layout/PageShell';
import { api, type Destination, type Recommendation } from '@/lib/api';
import { paths } from '@/router/paths';
import { DestinationMap } from '@/components/maps/DestinationMap';

interface ItineraryItem {
  id:string;
  day:number;
  title:string;
  time:string;
  notes:string;
}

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
  const [pace,setPace] = useState<'relaxed'|'balanced'|'packed'>('balanced');
  const [interests,setInterests] = useState<string[]>([]);
  const [itinerary,setItinerary] = useState<ItineraryItem[]>([]);
  const [recommendations,setRecommendations] = useState<Recommendation[]>([]);
  const [recommending,setRecommending] = useState(false);
  const tripId=params.get('trip');
  const selectedDestination=destinations.find(destination=>destination.id===destinationId);
  useEffect(()=>{
    Promise.all([
      api.destinations().then(r=>r.data),
      tripId ? api.trip(tripId).then(r=>r.data) : Promise.resolve(undefined),
    ]).then(([places,trip])=>{
      setDestinations(places);
      if (trip) {
        setName(trip.name); setDestinationId(trip.destinationId); setStartDate(trip.startDate);
        setEndDate(trip.endDate); setTravelers(trip.travelers); setPace(trip.pace);
        setInterests(trip.interests); setItinerary(trip.itinerary);
      }
    }).catch(e=>setError(e.message)).finally(()=>setLoading(false));
  },[tripId]);
  const toggleInterest=(interest:string)=>setInterests(current=>current.includes(interest)?current.filter(v=>v!==interest):[...current,interest]);
  const addItem=(day:number)=>{
    setItinerary(current=>[...current,{id:`item_${Date.now()}_${current.length}`,day,title:'',time:'',notes:''}]);
  };
  const updateItem=(id:string,patch:Partial<ItineraryItem>)=>setItinerary(current=>current.map(item=>item.id===id?{...item,...patch}:item));
  const removeItem=(id:string)=>setItinerary(current=>current.filter(item=>item.id!==id));
  const getRecommendations=async()=>{
    if (!startDate || !endDate || endDate<=startDate) { setError('Choose a date range before finding recommendations.'); return; }
    setRecommending(true); setError('');
    try {
      const days=Math.round((new Date(endDate).getTime()-new Date(startDate).getTime())/86400000)+1;
      const result=await api.recommendations({interests,pace,days,travelers});
      setRecommendations(result.data);
    } catch(e) { setError(e instanceof Error?e.message:'Could not find recommendations.'); }
    finally { setRecommending(false); }
  };
  const submit = async (event:React.FormEvent) => {
    event.preventDefault();
    setError('');
    if (!destinationId || !startDate || !endDate || endDate <= startDate) { setError('Choose a destination and a valid date range.'); return; }
    setSaving(true);
    try {
      const body={destinationId,name:name.trim() || undefined,startDate,endDate,travelers,pace,interests,itinerary};
      if (tripId) await api.updateTrip(tripId,body);
      else await api.createTrip(body);
      navigate(paths.dashboard);
    } catch(e) { setError(e instanceof Error ? e.message : 'Could not create the trip.'); }
    finally { setSaving(false); }
  };
  if (loading) return <PageShell eyebrow="Plan" title="Preparing trip planner" description=""><LoadingSpinner label="Loading destinations" /></PageShell>;
  return (
    <PageShell
      eyebrow="Plan"
      title={tripId?'Edit your trip':'Plan a trip'}
      description="Set the essentials, then build a practical day-by-day itinerary."
    >
      <form onSubmit={submit} className="grid max-w-3xl gap-5 md:grid-cols-2">
        <Input label="Trip name" value={name} onChange={e=>setName(e.target.value)} placeholder="Kyoto in spring" className="md:col-span-2" />
        <div className="flex flex-col gap-1.5"><label htmlFor="destination" className="text-sm font-medium">Destination</label><select id="destination" value={destinationId} onChange={e=>setDestinationId(e.target.value)} className="h-10 rounded-panel border border-[var(--atlas-border)] bg-[var(--atlas-bg)] px-3"><option value="">Choose a place</option>{destinations.map(d=><option key={d.id} value={d.id}>{d.name}, {d.country}</option>)}</select></div>
        <Input label="Travelers" type="number" min={1} max={20} value={travelers} onChange={e=>setTravelers(Number(e.target.value))} />
        <Input label="Start date" type="date" value={startDate} onChange={e=>setStartDate(e.target.value)} />
        <Input label="End date" type="date" value={endDate} onChange={e=>setEndDate(e.target.value)} />
        <div className="flex flex-col gap-1.5"><label htmlFor="pace" className="text-sm font-medium">Travel pace</label><select id="pace" value={pace} onChange={e=>setPace(e.target.value as typeof pace)} className="h-10 rounded-panel border border-[var(--atlas-border)] bg-[var(--atlas-bg)] px-3"><option value="relaxed">Relaxed</option><option value="balanced">Balanced</option><option value="packed">Packed</option></select></div>
        <fieldset className="flex flex-col gap-2 md:col-span-2"><legend className="text-sm font-medium">Interests</legend><div className="flex flex-wrap gap-2">{['Culture','Food','Nature','Adventure','Shopping','Nightlife'].map(interest=><button key={interest} type="button" aria-pressed={interests.includes(interest)} onClick={()=>toggleInterest(interest)} className={`rounded-badge border px-3 py-1.5 text-sm ${interests.includes(interest)?'border-atlas-horizon-500 bg-atlas-horizon-600 text-white':'border-[var(--atlas-border)] text-[var(--atlas-muted)]'}`}>{interest}</button>)}</div></fieldset>
        <div className="md:col-span-2"><Button type="button" variant="secondary" loading={recommending} onClick={getRecommendations}>Suggest destinations</Button></div>
        {recommendations.length>0&&<div className="md:col-span-2 grid gap-3 sm:grid-cols-3">{recommendations.map(item=><button type="button" key={item.destination.id} onClick={()=>setDestinationId(item.destination.id)} className={`rounded-panel border p-card text-left ${destinationId===item.destination.id?'border-atlas-horizon-500 bg-[var(--atlas-surface)]':'border-[var(--atlas-border)]'}`}><strong>{item.destination.name}</strong><span className="mt-1 block text-xs text-[var(--atlas-muted)]">{item.destination.country} · {item.score}% match</span><span className="mt-2 block text-xs">{item.reasons.join(' · ')}</span></button>)}</div>}
        {selectedDestination&&<DestinationMap
          name={selectedDestination.name}
          country={selectedDestination.country}
          latitude={selectedDestination.location.latitude}
          longitude={selectedDestination.location.longitude}
          className="md:col-span-2"
        />}
        {error && <p role="alert" className="text-sm text-atlas-sunset-500 md:col-span-2">{error}</p>}
        {startDate && endDate && endDate>startDate && <div className="md:col-span-2 border-t border-[var(--atlas-border)] pt-5"><h2 className="font-display text-lg font-semibold">Itinerary</h2><div className="mt-3 space-y-5">{Array.from({length:Math.min(14,Math.round((new Date(endDate).getTime()-new Date(startDate).getTime())/86400000)+1)},(_,index)=>{const day=index+1;const items=itinerary.filter(item=>item.day===day);return <section key={day} className="rounded-panel border border-[var(--atlas-border)] p-card"><div className="flex items-center justify-between"><h3 className="font-semibold">Day {day}</h3><Button type="button" variant="secondary" size="sm" onClick={()=>addItem(day)}>Add activity</Button></div>{items.length?<div className="mt-3 space-y-3">{items.map(item=><div key={item.id} className="grid gap-2 md:grid-cols-[100px_1fr_1fr_auto]"><Input label="Time" hideLabel value={item.time} onChange={e=>updateItem(item.id,{time:e.target.value})} placeholder="09:30" /><Input label="Activity" hideLabel value={item.title} onChange={e=>updateItem(item.id,{title:e.target.value})} placeholder="Activity" /><Input label="Notes" hideLabel value={item.notes} onChange={e=>updateItem(item.id,{notes:e.target.value})} placeholder="Notes" /><Button type="button" variant="danger" size="sm" onClick={()=>removeItem(item.id)}>Remove</Button></div>)}</div>:<p className="mt-2 text-sm text-[var(--atlas-muted)]">No activities planned.</p>}</section>})}</div></div>}
        <div className="md:col-span-2"><Button type="submit" size="lg" loading={saving}>{tripId?'Save changes':'Create trip'}</Button></div>
      </form>
    </PageShell>
  );
}
