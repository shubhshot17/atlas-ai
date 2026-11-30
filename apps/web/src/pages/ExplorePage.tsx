import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { DestinationCard } from '@/components/destination/DestinationCard';
import { Badge, EmptyState, Input, LoadingSpinner } from '@/components/ui';
import { PageShell } from '@/components/layout/PageShell';
import { api, type Destination } from '@/lib/api';

/**
 * Placeholder destination catalogue. Search is wired to the `q` query param so
 * the URL shape stays stable once real results are fetched.
 */
export function ExplorePage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const query = searchParams.get('q') ?? '';
  const category = searchParams.get('category') ?? '';
  const [destinations, setDestinations] = useState<Destination[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    setLoading(true); setError('');
    const params = new URLSearchParams();
    if (query) params.set('q', query);
    if (category) params.set('category', category);
    api.destinations(params.size ? `?${params}` : '').then(result => setDestinations(result.data)).catch(e => setError(e.message)).finally(() => setLoading(false));
  }, [query, category]);

  const categories = useMemo(() => ['Culture','Adventure','Beaches','Mountains'], []);
  const updateFilter = (key:string, value:string) => {
    const next = new URLSearchParams(searchParams);
    value ? next.set(key,value) : next.delete(key);
    setSearchParams(next,{replace:true});
  };

  const updateQuery = (value: string) => {
    const next = new URLSearchParams(searchParams);
    if (value) {
      next.set('q', value);
    } else {
      next.delete('q');
    }
    setSearchParams(next, { replace: true });
  };

  return (
    <PageShell
      eyebrow="Discover"
      title="Explore destinations"
      description="Search the destination catalogue by city, region, or country."
    >
      <div className="max-w-md">
        <Input
          label="Search destinations"
          type="search"
          placeholder="Where to next?"
          value={query}
          onChange={(event) => updateQuery(event.target.value)}
        />
      </div>
      <div className="mt-6 flex flex-wrap gap-2">
        {['',...categories].map(item => (
          <button key={item || 'all'} type="button" onClick={() => updateFilter('category',item)} className="focus-visible:outline-2">
            <Badge variant={!item || category === item ? 'accent' : 'neutral'}>{item || 'All places'}</Badge>
          </button>
        ))}
      </div>
      {loading ? <div className="mt-10 flex justify-center"><LoadingSpinner size={32} label="Loading destinations" /></div>
        : error ? <div className="mt-8"><EmptyState title="Could not load destinations" description={error} /></div>
        : destinations.length ? <ul className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">{destinations.map(destination => <li key={destination.id}><DestinationCard destination={destination} sample /></li>)}</ul>
        : <div className="mt-8"><EmptyState icon="🗺️" title={`No results for “${query || category || 'that search'}”`} description="Try another place or clear the category." /></div>}
    </PageShell>
  );
}
