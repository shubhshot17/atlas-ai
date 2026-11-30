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

interface Expense {
  id:string;
  category:'stay'|'transport'|'food'|'activities'|'shopping'|'other';
  description:string;
  amount:number;
  date:string;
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
  const [budgetLimit,setBudgetLimit] = useState(0);
  const [currency,setCurrency] = useState('USD');
  const [expenses,setExpenses] = useState<Expense[]>([]);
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
        setBudgetLimit(trip.budgetLimit ?? trip.budgetEstimate); setCurrency(trip.currency ?? 'USD'); setExpenses(trip.expenses ?? []);
      }
    }).catch(e=>setError(e.message)).finally(()=>setLoading(false));
  },[tripId]);
  const toggleInterest=(interest:string)=>setInterests(current=>current.includes(interest)?current.filter(v=>v!==interest):[...current,interest]);
  const addItem=(day:number)=>{
    setItinerary(current=>[...current,{id:`item_${Date.now()}_${current.length}`,day,title:'',time:'',notes:''}]);
  };
  const updateItem=(id:string,patch:Partial<ItineraryItem>)=>setItinerary(current=>current.map(item=>item.id===id?{...item,...patch}:item));
  const removeItem=(id:string)=>setItinerary(current=>current.filter(item=>item.id!==id));
  const addExpense=()=>setExpenses(current=>[...current,{id:`expense_${Date.now()}_${current.length}`,category:'other',description:'',amount:0,date:startDate}]);
  const updateExpense=(id:string,patch:Partial<Expense>)=>setExpenses(current=>current.map(expense=>expense.id===id?{...expense,...patch}:expense));
  const removeExpense=(id:string)=>setExpenses(current=>current.filter(expense=>expense.id!==id));
  const spent=expenses.reduce((total,expense)=>total+Number(expense.amount||0),0);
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
      const body={destinationId,name:name.trim() || undefined,startDate,endDate,travelers,pace,interests,itinerary,budgetLimit,currency,expenses};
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
        <div className="md:col-span-2 grid gap-4 border-t border-[var(--atlas-border)] pt-5 sm:grid-cols-3">
          <Input label="Budget limit" type="number" min={0} value={budgetLimit} onChange={e=>setBudgetLimit(Number(e.target.value))} />
          <div className="flex flex-col gap-1.5"><label htmlFor="currency" className="text-sm font-medium">Currency</label><select id="currency" value={currency} onChange={e=>setCurrency(e.target.value)} className="h-10 rounded-panel border border-[var(--atlas-border)] bg-[var(--atlas-bg)] px-3"><option>USD</option><option>EUR</option><option>GBP</option><option>JPY</option><option>INR</option></select></div>
          <div className="rounded-panel border border-[var(--atlas-border)] p-card"><p className="text-xs text-[var(--atlas-muted)]">Remaining</p><p className={`mt-1 font-display text-xl font-semibold ${budgetLimit-spent<0?'text-atlas-sunset-500':'text-[var(--atlas-text)]'}`}>{currency} {Math.max(0,budgetLimit-spent).toLocaleString()}</p><p className="mt-1 text-xs text-[var(--atlas-muted)]">{currency} {spent.toLocaleString()} spent</p></div>
        </div>
        <div className="md:col-span-2">
          <div className="flex items-center justify-between"><h2 className="font-display text-lg font-semibold">Expenses</h2><Button type="button" variant="secondary" size="sm" onClick={addExpense}>Add expense</Button></div>
          {expenses.length? <div className="mt-3 space-y-3">{expenses.map(expense=><div key={expense.id} className="grid gap-2 rounded-panel border border-[var(--atlas-border)] p-card sm:grid-cols-[130px_1fr_100px_130px_auto]">
            <select aria-label="Expense category" value={expense.category} onChange={e=>updateExpense(expense.id,{category:e.target.value as Expense['category']})} className="h-10 rounded-panel border border-[var(--atlas-border)] bg-[var(--atlas-bg)] px-2"><option value="stay">Stay</option><option value="transport">Transport</option><option value="food">Food</option><option value="activities">Activities</option><option value="shopping">Shopping</option><option value="other">Other</option></select>
            <Input label="Description" hideLabel value={expense.description} onChange={e=>updateExpense(expense.id,{description:e.target.value})} placeholder="Description" />
            <Input label="Amount" hideLabel type="number" min={0} value={expense.amount} onChange={e=>updateExpense(expense.id,{amount:Number(e.target.value)})} />
            <Input label="Expense date" hideLabel type="date" value={expense.date} onChange={e=>updateExpense(expense.id,{date:e.target.value})} />
            <Button type="button" variant="danger" size="sm" onClick={()=>removeExpense(expense.id)}>Remove</Button>
          </div>)}</div>:<p className="mt-2 text-sm text-[var(--atlas-muted)]">No expenses recorded.</p>}
        </div>
        {error && <p role="alert" className="text-sm text-atlas-sunset-500 md:col-span-2">{error}</p>}
        {startDate && endDate && endDate>startDate && <div className="md:col-span-2 border-t border-[var(--atlas-border)] pt-5"><h2 className="font-display text-lg font-semibold">Itinerary</h2><div className="mt-3 space-y-5">{Array.from({length:Math.min(14,Math.round((new Date(endDate).getTime()-new Date(startDate).getTime())/86400000)+1)},(_,index)=>{const day=index+1;const items=itinerary.filter(item=>item.day===day);return <section key={day} className="rounded-panel border border-[var(--atlas-border)] p-card"><div className="flex items-center justify-between"><h3 className="font-semibold">Day {day}</h3><Button type="button" variant="secondary" size="sm" onClick={()=>addItem(day)}>Add activity</Button></div>{items.length?<div className="mt-3 space-y-3">{items.map(item=><div key={item.id} className="grid gap-2 md:grid-cols-[100px_1fr_1fr_auto]"><Input label="Time" hideLabel value={item.time} onChange={e=>updateItem(item.id,{time:e.target.value})} placeholder="09:30" /><Input label="Activity" hideLabel value={item.title} onChange={e=>updateItem(item.id,{title:e.target.value})} placeholder="Activity" /><Input label="Notes" hideLabel value={item.notes} onChange={e=>updateItem(item.id,{notes:e.target.value})} placeholder="Notes" /><Button type="button" variant="danger" size="sm" onClick={()=>removeItem(item.id)}>Remove</Button></div>)}</div>:<p className="mt-2 text-sm text-[var(--atlas-muted)]">No activities planned.</p>}</section>})}</div></div>}
        <div className="md:col-span-2"><Button type="submit" size="lg" loading={saving}>{tripId?'Save changes':'Create trip'}</Button></div>
      </form>
    </PageShell>
  );
}
