import { useEffect,useState } from 'react';
import { useParams,Link } from 'react-router-dom';
import { Badge,Button,Card,CardBody,CardTitle,EmptyState,LoadingSpinner } from '@/components/ui';
import { PageShell } from '@/components/layout/PageShell';
import { api,type Trip } from '@/lib/api';
import { paths } from '@/router/paths';

export function PublicTripPage() {
  const {token}=useParams();
  const [trip,setTrip]=useState<Trip>();
  const [loading,setLoading]=useState(true);
  const [error,setError]=useState('');
  useEffect(()=>{
    if (!token) { setLoading(false); return; }
    api.publicTrip(token).then(result=>setTrip(result.data)).catch(e=>setError(e.message)).finally(()=>setLoading(false));
  },[token]);
  if (loading) return <PageShell eyebrow="Shared trip" title="Loading trip" description=""><LoadingSpinner label="Loading shared trip" /></PageShell>;
  if (error||!trip) return <PageShell eyebrow="Shared trip" title="Trip unavailable" description="This link may have been revoked or expired."><EmptyState title="Shared trip not found" description={error||'Ask the trip owner for a new link.'} action={<Link to={paths.explore}><Button>Explore destinations</Button></Link>} /></PageShell>;
  return <PageShell eyebrow="Shared trip" title={trip.name} description={`${trip.destinationName} · ${trip.startDate} to ${trip.endDate}`}><div className="grid gap-4 md:grid-cols-3"><Card><CardTitle>Travelers</CardTitle><CardBody className="mt-2 text-xl">{trip.travelers}</CardBody></Card><Card><CardTitle>Pace</CardTitle><CardBody className="mt-2 text-xl capitalize">{trip.pace}</CardBody></Card><Card><CardTitle>Itinerary</CardTitle><CardBody className="mt-2 text-xl">{trip.itinerary.length} activities</CardBody></Card></div><div className="mt-5 space-y-3">{Array.from(new Set(trip.itinerary.map(item=>item.day))).sort((a,b)=>a-b).map(day=>{const items=trip.itinerary.filter(item=>item.day===day);return <Card key={day}><CardTitle>Day {day}</CardTitle><CardBody><ul className="mt-2 space-y-2">{items.map(item=><li key={item.id}><Badge variant="neutral">{item.time||'Any time'}</Badge> <strong className="ml-2 text-[var(--atlas-text)]">{item.title}</strong>{item.notes&&<p className="mt-1">{item.notes}</p>}</li>)}</ul></CardBody></Card>})}</div></PageShell>;
}
