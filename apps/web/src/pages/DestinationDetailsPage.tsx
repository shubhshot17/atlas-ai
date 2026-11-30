import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Badge, Button, Card, CardBody, CardTitle, EmptyState, LoadingSpinner } from '@/components/ui';
import { PageShell } from '@/components/layout/PageShell';
import { DESTINATION_PARAM, paths } from '@/router/paths';
import { api, type Destination } from '@/lib/api';
import { DestinationMap } from '@/components/maps/DestinationMap';

/**
 * Placeholder destination detail page. Reads the `:destinationId` route param
 * so the URL contract is fixed before the catalogue API is available.
 */
export function DestinationDetailsPage() {
  // `DESTINATION_PARAM` is a literal type, so the param comes back typed.
  const params = useParams();
  const destinationId = params[DESTINATION_PARAM];
  const [destination,setDestination] = useState<Destination>();
  const [loading,setLoading] = useState(true);
  const [error,setError] = useState('');
  useEffect(() => {
    if (!destinationId) { setLoading(false); return; }
    api.destination(destinationId).then(result=>setDestination(result.data)).catch(e=>setError(e.message)).finally(()=>setLoading(false));
  },[destinationId]);

  if (loading) return <PageShell eyebrow="Destination" title="Loading destination" description=""><LoadingSpinner size={32} label="Loading" /></PageShell>;
  if (error || !destination) return <PageShell eyebrow="Destination" title="Destination unavailable" description="We could not find this sample place."><EmptyState title="Not found" description={error || 'Choose another destination.'} action={<Link to={paths.explore}><Button>Back to explore</Button></Link>} /></PageShell>;

  return (
    <PageShell
      eyebrow={`${destination.country} · ${destination.category}`}
      title={destination.name}
      description={destination.description}
      action={
        <Link to={paths.explore}>
          <Button variant="secondary" size="sm">
            Back to explore
          </Button>
        </Link>
      }
    >
      <div className="overflow-hidden rounded-panel border border-[var(--atlas-border)]"><img src={destination.image.src} alt={destination.image.alt} className="h-72 w-full object-cover md:h-96" /></div>
      <DestinationMap
        name={destination.name}
        country={destination.country}
        latitude={destination.location.latitude}
        longitude={destination.location.longitude}
        className="mt-5"
      />
      <Badge variant="accent" withDot className="mt-5">Sample destination</Badge>
      <div className="mt-5 grid gap-4 md:grid-cols-3">
        <Card><CardTitle>Why visit</CardTitle><CardBody className="mt-2">{destination.description}</CardBody></Card>
        <Card><CardTitle>Points of interest</CardTitle><CardBody className="mt-2"><ul className="space-y-1">{destination.highlights.map(item=><li key={item}>• {item}</li>)}</ul></CardBody></Card>
        <Card><CardTitle>When to go</CardTitle><CardBody className="mt-2">{destination.bestTime}</CardBody></Card>
      </div>
      <div className="mt-6"><Link to={`${paths.planTrip}?destination=${encodeURIComponent(destination.id)}`}><Button size="lg">Plan a trip to {destination.name}</Button></Link></div>
    </PageShell>
  );
}
