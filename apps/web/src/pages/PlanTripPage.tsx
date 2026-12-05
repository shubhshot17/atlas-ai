import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Badge, Button, Input, LoadingSpinner } from '@/components/ui';
import { PageShell } from '@/components/layout/PageShell';
import { api, type Destination, type Recommendation } from '@/lib/api';
import { paths } from '@/router/paths';
import { DestinationMap } from '@/components/maps/DestinationMap';

interface ItineraryItem {
  id: string;
  day: number;
  title: string;
  time: string;
  notes: string;
}

interface Expense {
  id: string;
  category: 'stay' | 'transport' | 'food' | 'activities' | 'shopping' | 'other';
  description: string;
  amount: number;
  date: string;
}

const FALLBACK_DESTINATIONS: Destination[] = [
  {
    id: 'dst_rome',
    name: 'Rome',
    country: 'Italy',
    countryCode: 'IT',
    description: 'Ancient marvels, lively piazzas, cobbled alleys in Trastevere, and world-class espresso and pasta.',
    category: 'Culture',
    budgetLevel: 'moderate',
    bestTime: 'April to May and September to October',
    highlights: [
      'Roam the Colosseum and Roman Forum',
      'Toss a coin into Trevi Fountain',
      'Marvel at the ancient Pantheon and Piazza Navona',
      'Explore Vatican City and St. Peter\'s Basilica',
      'Wander through the cobbled alleys of Trastevere',
      'Watch sunset from the Spanish Steps and Villa Borghese',
    ],
    image: {
      src: 'https://images.unsplash.com/photo-1552832230-c0197dd311b5?auto=format&fit=crop&w=1200&q=75',
      alt: 'The historic Colosseum bathed in warm sunlight under a blue sky in Rome, Italy.',
    },
    location: { latitude: 41.9028, longitude: 12.4964 },
    isSample: true,
  },
  {
    id: 'dst_kyoto',
    name: 'Kyoto',
    country: 'Japan',
    countryCode: 'JP',
    description: 'Temple gardens, wooden machiya streets, and a slow food scene along the Kamo river.',
    category: 'Culture',
    budgetLevel: 'moderate',
    bestTime: 'March to May and October to November',
    highlights: [
      'Walk the Fushimi Inari trails',
      'Explore Higashiyama at sunrise',
      'Taste the Nishiki market',
      'Roam the Arashiyama Bamboo Grove',
      'Wander around the golden Kinkaku-ji temple',
    ],
    image: {
      src: 'https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?auto=format&fit=crop&w=1200&q=75',
      alt: 'A path lined with vermilion torii gates climbing a wooded hillside.',
    },
    location: { latitude: 35.0116, longitude: 135.7681 },
    isSample: true,
  },
  {
    id: 'dst_prague',
    name: 'Prague',
    country: 'Czechia',
    countryCode: 'CZ',
    description: 'A river city of bridges and red rooftops, with a castle district that rewards walking.',
    category: 'Culture',
    budgetLevel: 'value',
    bestTime: 'April to June and September',
    highlights: [
      'Cross Charles Bridge before 8am',
      'Climb to Prague Castle',
      'Explore Letna\'s viewpoints',
      'Roam Old Town Square & Astronomical Clock',
      'Wander through historic Malá Strana',
    ],
    image: {
      src: 'https://images.unsplash.com/photo-1519677100203-a0e668c92439?auto=format&fit=crop&w=1200&q=75',
      alt: 'Charles Bridge spanning the Vltava river toward Prague Castle.',
    },
    location: { latitude: 50.0755, longitude: 14.4378 },
    isSample: true,
  },
  {
    id: 'dst_capetown',
    name: 'Cape Town',
    country: 'South Africa',
    countryCode: 'ZA',
    description: 'Table Mountain trails, a working harbour, and cold Atlantic beaches on the Cape peninsula.',
    category: 'Adventure',
    budgetLevel: 'moderate',
    bestTime: 'November to March',
    highlights: [
      'Hike Lion\'s Head for sunrise',
      'Cycle Chapman\'s Peak coastal drive',
      'Visit the V&A Waterfront',
      'Ride Table Mountain Aerial Cableway',
      'Roam Boulders Beach penguin sanctuary',
    ],
    image: {
      src: 'https://images.unsplash.com/photo-1580060839134-75a5edca2e99?auto=format&fit=crop&w=1200&q=75',
      alt: 'Table Mountain rising behind the Cape Town shoreline at sunset.',
    },
    location: { latitude: -33.9249, longitude: 18.4241 },
    isSample: true,
  },
  {
    id: 'dst_tokyo',
    name: 'Tokyo',
    country: 'Japan',
    countryCode: 'JP',
    description: 'Dense neighbourhoods of neon and transit, where every district feels like a new city.',
    category: 'Culture',
    budgetLevel: 'moderate',
    bestTime: 'March to May and October to November',
    highlights: [
      'Eat through a Shinjuku alley',
      'Walk Asakusa and Senso-ji',
      'See the view from Shibuya Sky',
      'Roam peaceful Meiji Shrine and Yoyogi Park',
      'Explore teamLab Planets digital art',
    ],
    image: {
      src: 'https://images.unsplash.com/photo-1540959733332-eab4deabeeaf?auto=format&fit=crop&w=1200&q=75',
      alt: 'A busy neon-lit shopping street in Tokyo at dusk.',
    },
    location: { latitude: 35.6762, longitude: 139.6503 },
    isSample: true,
  },
  {
    id: 'dst_bali',
    name: 'Bali',
    country: 'Indonesia',
    countryCode: 'ID',
    description: 'Temple terraces, volcanic ridges, surf towns, and warm evenings by the rice fields.',
    category: 'Beaches',
    budgetLevel: 'value',
    bestTime: 'April to October',
    highlights: [
      'Sunrise at Mount Batur',
      'Walk Sidemen\'s rice terraces',
      'Surf at Uluwatu and watch temple dance',
      'Roam Sacred Monkey Forest in Ubud',
      'Explore Pura Ulun Danu Bratan lake temple',
    ],
    image: {
      src: 'https://images.unsplash.com/photo-1537996194471-e657df975ab4?auto=format&fit=crop&w=1200&q=75',
      alt: 'A Balinese temple gate rising above lush tropical greenery.',
    },
    location: { latitude: -8.3405, longitude: 115.092 },
    isSample: true,
  },
  {
    id: 'dst_interlaken',
    name: 'Interlaken',
    country: 'Switzerland',
    countryCode: 'CH',
    description: 'A compact alpine base between blue lakes and high trails across the Bernese Oberland.',
    category: 'Mountains',
    budgetLevel: 'premium',
    bestTime: 'June to September',
    highlights: [
      'Walk the shores of Lake Brienz',
      'Take a train toward Jungfraujoch',
      'Hike Harder Kulm',
      'Roam the Lauterbrunnen Valley of 72 waterfalls',
      'Cruise Lake Thun under alpine peaks',
    ],
    image: {
      src: 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=1200&q=75',
      alt: 'Snow-covered alpine mountains above a green valley.',
    },
    location: { latitude: 46.6863, longitude: 7.8632 },
    isSample: true,
  },
];

export function PlanTripPage() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const [destinations, setDestinations] = useState<Destination[]>([]);
  const [selectedCountry, setSelectedCountry] = useState<string>('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [notification, setNotification] = useState('');
  const [name, setName] = useState('');
  const [destinationId, setDestinationId] = useState(params.get('destination') ?? '');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [travelers, setTravelers] = useState(2);
  const [pace, setPace] = useState<'relaxed' | 'balanced' | 'packed'>('balanced');
  const [interests, setInterests] = useState<string[]>([]);
  const [itinerary, setItinerary] = useState<ItineraryItem[]>([]);
  const [recommendations, setRecommendations] = useState<Recommendation[]>([]);
  const [recommending, setRecommending] = useState(false);
  const [budgetLimit, setBudgetLimit] = useState(0);
  const [currency, setCurrency] = useState('USD');
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [customPlaces, setCustomPlaces] = useState<string[]>([]);
  const [customPlaceInput, setCustomPlaceInput] = useState<string>('');
  const [selectedAddDay, setSelectedAddDay] = useState<Record<string, number>>({});

  const tripId = params.get('trip');
  const selectedDestination = destinations.find(destination => destination.id === destinationId);

  useEffect(() => {
    Promise.all([
      api.destinations().then(r => r.data).catch(() => FALLBACK_DESTINATIONS),
      tripId ? api.trip(tripId).then(r => r.data) : Promise.resolve(undefined),
    ]).then(([places, trip]) => {
      const activeList = places && places.length > 0 ? places : FALLBACK_DESTINATIONS;
      setDestinations(activeList);
      if (trip) {
        setName(trip.name);
        setDestinationId(trip.destinationId);
        setStartDate(trip.startDate);
        setEndDate(trip.endDate);
        setTravelers(trip.travelers);
        setPace(trip.pace);
        setInterests(trip.interests);
        setItinerary(trip.itinerary);
        setBudgetLimit(trip.budgetLimit ?? trip.budgetEstimate);
        setCurrency(trip.currency ?? 'USD');
        setExpenses(trip.expenses ?? []);
        const found = activeList.find(d => d.id === trip.destinationId);
        if (found) setSelectedCountry(found.country);
      } else if (params.get('destination')) {
        const found = activeList.find(d => d.id === params.get('destination'));
        if (found) setSelectedCountry(found.country);
      }
    }).catch(e => setError(e.message)).finally(() => setLoading(false));
  }, [tripId, params]);

  const availableCountries = useMemo(() => {
    return Array.from(new Set(destinations.map(d => d.country))).sort();
  }, [destinations]);

  const filteredDestinations = useMemo(() => {
    if (!selectedCountry) return destinations;
    return destinations.filter(d => d.country === selectedCountry);
  }, [destinations, selectedCountry]);

  const handleCountryChange = (country: string) => {
    setSelectedCountry(country);
    if (!country) return;
    const match = destinations.find(d => d.country === country);
    if (match && (!selectedDestination || selectedDestination.country !== country)) {
      setDestinationId(match.id);
    }
  };

  const handleDestinationChange = (id: string) => {
    setDestinationId(id);
    const found = destinations.find(d => d.id === id);
    if (found) {
      setSelectedCountry(found.country);
    }
  };

  const allExcitingPlaces = useMemo(() => {
    const base = selectedDestination?.highlights ?? [];
    const merged = new Set(base);
    for (const place of customPlaces) {
      merged.add(place);
    }
    return Array.from(merged);
  }, [selectedDestination, customPlaces]);

  const totalDays = useMemo(() => {
    if (!startDate || !endDate || endDate <= startDate) return 0;
    return Math.min(14, Math.round((new Date(endDate).getTime() - new Date(startDate).getTime()) / 86400000) + 1);
  }, [startDate, endDate]);

  const getScheduledDay = (placeName: string): number | null => {
    const lower = placeName.toLowerCase().trim();
    const match = itinerary.find(item => item.title.toLowerCase().trim() === lower);
    return match ? match.day : null;
  };

  const addExcitingPlaceToItinerary = (placeName: string, day: number) => {
    const safeDay = Math.max(1, day);
    const existingForDay = itinerary.filter(i => i.day === safeDay);
    const timeSlots = ['09:00', '11:30', '14:00', '16:30', '19:00', '21:00'];
    const suggestedTime = timeSlots[existingForDay.length % timeSlots.length] ?? '10:00';
    const notes = selectedDestination
      ? `Must-visit exciting place in ${selectedDestination.name}, ${selectedDestination.country}`
      : 'Exciting place to roam';

    setItinerary(current => [
      ...current,
      {
        id: `place_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
        day: safeDay,
        title: placeName,
        time: suggestedTime,
        notes,
      },
    ]);

    setNotification(`Added "${placeName}" to Day ${safeDay}!`);
    setTimeout(() => setNotification(''), 3000);
  };

  const handleAddCustomPlace = () => {
    const trimmed = customPlaceInput.trim();
    if (!trimmed) return;
    if (!customPlaces.includes(trimmed)) {
      setCustomPlaces(prev => [...prev, trimmed]);
    }
    setCustomPlaceInput('');
  };

  const toggleInterest = (interest: string) => {
    setInterests(current => current.includes(interest) ? current.filter(v => v !== interest) : [...current, interest]);
  };

  const addItem = (day: number) => {
    setItinerary(current => [
      ...current,
      { id: `item_${Date.now()}_${current.length}`, day, title: '', time: '', notes: '' },
    ]);
  };

  const updateItem = (id: string, patch: Partial<ItineraryItem>) => {
    setItinerary(current => current.map(item => item.id === id ? { ...item, ...patch } : item));
  };

  const removeItem = (id: string) => {
    setItinerary(current => current.filter(item => item.id !== id));
  };

  const addExpense = () => {
    setExpenses(current => [
      ...current,
      { id: `expense_${Date.now()}_${current.length}`, category: 'other', description: '', amount: 0, date: startDate },
    ]);
  };

  const updateExpense = (id: string, patch: Partial<Expense>) => {
    setExpenses(current => current.map(expense => expense.id === id ? { ...expense, ...patch } : expense));
  };

  const removeExpense = (id: string) => {
    setExpenses(current => current.filter(expense => expense.id !== id));
  };

  const spent = expenses.reduce((total, expense) => total + Number(expense.amount || 0), 0);

  const getRecommendations = async () => {
    if (!startDate || !endDate || endDate <= startDate) {
      setError('Choose a date range before finding recommendations.');
      return;
    }
    setRecommending(true);
    setError('');
    try {
      const days = Math.round((new Date(endDate).getTime() - new Date(startDate).getTime()) / 86400000) + 1;
      const result = await api.recommendations({ interests, pace, days, travelers });
      setRecommendations(result.data);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not find recommendations.');
    } finally {
      setRecommending(false);
    }
  };

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError('');
    if (!destinationId || !startDate || !endDate || endDate <= startDate) {
      setError('Choose a destination and a valid date range.');
      return;
    }
    setSaving(true);
    try {
      // Clean itinerary items so that items with empty titles receive a fallback name
      const sanitizedItinerary = itinerary.map((item, idx) => ({
        ...item,
        title: item.title.trim() || `Activity ${idx + 1}`,
      }));

      const body = {
        destinationId,
        name: name.trim() || undefined,
        startDate,
        endDate,
        travelers,
        pace,
        interests,
        itinerary: sanitizedItinerary,
        budgetLimit,
        currency,
        expenses,
      };

      if (tripId) await api.updateTrip(tripId, body);
      else await api.createTrip(body);
      navigate(paths.dashboard);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not create the trip.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <PageShell eyebrow="Plan" title="Preparing trip planner" description="">
        <LoadingSpinner label="Loading destinations" />
      </PageShell>
    );
  }

  const defaultPlaceholder = selectedDestination
    ? `Roaming ${selectedDestination.name}, ${selectedDestination.country}`
    : 'e.g. Roaming Rome in spring';

  return (
    <PageShell
      eyebrow="Plan"
      title={tripId ? 'Edit your trip' : 'Plan a trip'}
      description="Choose a country to roam, discover exciting places to visit, and build a practical day-by-day itinerary."
    >
      {notification && (
        <div
          role="status"
          className="mb-4 rounded-panel border border-atlas-horizon-500 bg-atlas-horizon-600/20 px-4 py-2.5 text-sm text-[var(--atlas-text)] shadow-sm"
        >
          {notification}
        </div>
      )}

      <form onSubmit={submit} className="grid max-w-3xl gap-5 md:grid-cols-2">
        <Input
          label="Trip name"
          value={name}
          onChange={e => setName(e.target.value)}
          placeholder={defaultPlaceholder}
          className="md:col-span-2"
        />

        {/* Country Selector for roaming */}
        <div className="flex flex-col gap-1.5">
          <label htmlFor="country" className="text-sm font-medium">
            Country to roam & explore
          </label>
          <select
            id="country"
            value={selectedCountry}
            onChange={e => handleCountryChange(e.target.value)}
            className="h-10 rounded-panel border border-[var(--atlas-border)] bg-[var(--atlas-bg)] px-3 text-sm text-[var(--atlas-text)]"
          >
            <option value="">All countries (Worldwide)</option>
            {availableCountries.map(c => (
              <option key={c} value={c}>
                {c === 'Italy' ? '🇮🇹 Italy' : c === 'Japan' ? '🇯🇵 Japan' : c === 'Czechia' ? '🇨🇿 Czechia' : c === 'South Africa' ? '🇿🇦 South Africa' : c === 'Indonesia' ? '🇮🇩 Indonesia' : c === 'Switzerland' ? '🇨🇭 Switzerland' : c}
              </option>
            ))}
          </select>
        </div>

        {/* Destination Selector */}
        <div className="flex flex-col gap-1.5">
          <label htmlFor="destination" className="text-sm font-medium">
            Destination / City
          </label>
          <select
            id="destination"
            value={destinationId}
            onChange={e => handleDestinationChange(e.target.value)}
            className="h-10 rounded-panel border border-[var(--atlas-border)] bg-[var(--atlas-bg)] px-3 text-sm text-[var(--atlas-text)]"
          >
            <option value="">Choose a place</option>
            {filteredDestinations.map(d => (
              <option key={d.id} value={d.id}>
                {d.name}, {d.country}
              </option>
            ))}
          </select>
        </div>

        <Input
          label="Travelers"
          type="number"
          min={1}
          max={20}
          value={travelers}
          onChange={e => setTravelers(Number(e.target.value))}
        />
        <Input
          label="Start date"
          type="date"
          value={startDate}
          onChange={e => setStartDate(e.target.value)}
        />
        <Input
          label="End date"
          type="date"
          value={endDate}
          onChange={e => setEndDate(e.target.value)}
        />

        <div className="flex flex-col gap-1.5">
          <label htmlFor="pace" className="text-sm font-medium">
            Travel pace
          </label>
          <select
            id="pace"
            value={pace}
            onChange={e => setPace(e.target.value as typeof pace)}
            className="h-10 rounded-panel border border-[var(--atlas-border)] bg-[var(--atlas-bg)] px-3 text-sm text-[var(--atlas-text)]"
          >
            <option value="relaxed">Relaxed</option>
            <option value="balanced">Balanced</option>
            <option value="packed">Packed</option>
          </select>
        </div>

        <fieldset className="flex flex-col gap-2 md:col-span-2">
          <legend className="text-sm font-medium">Interests</legend>
          <div className="flex flex-wrap gap-2">
            {['Culture', 'Food', 'Nature', 'Adventure', 'Shopping', 'Nightlife'].map(interest => (
              <button
                key={interest}
                type="button"
                aria-pressed={interests.includes(interest)}
                onClick={() => toggleInterest(interest)}
                className={`rounded-badge border px-3 py-1.5 text-sm transition-colors ${interests.includes(interest)
                    ? 'border-atlas-horizon-500 bg-atlas-horizon-600 text-white'
                    : 'border-[var(--atlas-border)] text-[var(--atlas-muted)] hover:border-atlas-horizon-400'
                  }`}
              >
                {interest}
              </button>
            ))}
          </div>
        </fieldset>

        <div className="md:col-span-2">
          <Button
            type="button"
            variant="secondary"
            loading={recommending}
            onClick={getRecommendations}
          >
            Suggest destinations
          </Button>
        </div>

        {recommendations.length > 0 && (
          <div className="md:col-span-2 grid gap-3 sm:grid-cols-3">
            {recommendations.map(item => (
              <button
                type="button"
                key={item.destination.id}
                onClick={() => handleDestinationChange(item.destination.id)}
                className={`rounded-panel border p-card text-left transition-colors ${destinationId === item.destination.id
                    ? 'border-atlas-horizon-500 bg-[var(--atlas-surface)]'
                    : 'border-[var(--atlas-border)] hover:border-atlas-horizon-400'
                  }`}
              >
                <strong>{item.destination.name}</strong>
                <span className="mt-1 block text-xs text-[var(--atlas-muted)]">
                  {item.destination.country} · {item.score}% match
                </span>
                <span className="mt-2 block text-xs">{item.reasons.join(' · ')}</span>
              </button>
            ))}
          </div>
        )}

        {/* Exciting Places to Visit & Roam Section */}
        {selectedDestination && (
          <div className="md:col-span-2 rounded-panel border border-[var(--atlas-border)] bg-[var(--atlas-surface)] p-5">
            <div className="flex flex-wrap items-start justify-between gap-2 border-b border-[var(--atlas-border)] pb-3">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant="accent">Roam {selectedDestination.country}</Badge>
                  <span className="text-xs text-[var(--atlas-muted)]">
                    {selectedDestination.category} · {selectedDestination.budgetLevel} budget
                  </span>
                </div>
                <h2 className="mt-2 font-display text-lg font-semibold text-[var(--atlas-text)]">
                  Exciting places to visit in {selectedDestination.name}, {selectedDestination.country}
                </h2>
                <p className="mt-1 text-xs text-[var(--atlas-muted)]">
                  🗓️ Best time to roam: {selectedDestination.bestTime}
                </p>
              </div>
            </div>

            <p className="mt-3 text-sm text-[var(--atlas-muted)]">
              {selectedDestination.description}
            </p>

            <div className="mt-4">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--atlas-muted)]">
                Top places to visit & add to your itinerary:
              </h3>

              <div className="mt-2.5 grid gap-2.5 sm:grid-cols-2">
                {allExcitingPlaces.map(place => {
                  const scheduledDay = getScheduledDay(place);
                  const selectedDay = selectedAddDay[place] ?? 1;

                  return (
                    <div
                      key={place}
                      className="flex flex-col justify-between gap-2 rounded-panel border border-[var(--atlas-border)] bg-[var(--atlas-bg)] p-3 text-sm"
                    >
                      <div className="flex items-start gap-2">
                        <span className="text-base select-none" aria-hidden="true">📍</span>
                        <div className="flex-1 min-w-0">
                          <p className="font-medium text-[var(--atlas-text)] leading-snug">{place}</p>
                          {scheduledDay ? (
                            <span className="mt-1 inline-block rounded bg-atlas-horizon-600/20 px-2 py-0.5 text-xs font-medium text-atlas-horizon-400">
                              ✓ Scheduled in Day {scheduledDay}
                            </span>
                          ) : (
                            <span className="mt-1 inline-block text-xs text-[var(--atlas-muted)]">
                              Not scheduled yet
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="mt-1 flex items-center justify-end gap-1.5 border-t border-[var(--atlas-border)]/50 pt-2">
                        {totalDays > 0 ? (
                          <>
                            <label htmlFor={`day-select-${place}`} className="text-xs text-[var(--atlas-muted)]">
                              Add to:
                            </label>
                            <select
                              id={`day-select-${place}`}
                              aria-label={`Select day for ${place}`}
                              value={selectedDay}
                              onChange={e => setSelectedAddDay(prev => ({ ...prev, [place]: Number(e.target.value) }))}
                              className="h-8 rounded border border-[var(--atlas-border)] bg-[var(--atlas-surface)] px-2 text-xs text-[var(--atlas-text)]"
                            >
                              {Array.from({ length: totalDays }, (_, i) => i + 1).map(d => (
                                <option key={d} value={d}>
                                  Day {d}
                                </option>
                              ))}
                            </select>
                            <Button
                              type="button"
                              variant="secondary"
                              size="sm"
                              onClick={() => addExcitingPlaceToItinerary(place, selectedDay)}
                            >
                              + Add to day
                            </Button>
                          </>
                        ) : (
                          <span className="text-xs text-[var(--atlas-muted)]">
                            Choose trip dates below to add
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Custom Exciting Place Input */}
            <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-[var(--atlas-border)] pt-3">
              <Input
                label="Add a custom place to roam"
                hideLabel
                value={customPlaceInput}
                onChange={e => setCustomPlaceInput(e.target.value)}
                placeholder="Add another exciting place or hidden spot to roam..."
                className="flex-1 min-w-[220px]"
              />
              <Button
                type="button"
                variant="secondary"
                size="sm"
                onClick={handleAddCustomPlace}
              >
                + Add custom place
              </Button>
            </div>
          </div>
        )}

        {selectedDestination && (
          <DestinationMap
            name={selectedDestination.name}
            country={selectedDestination.country}
            latitude={selectedDestination.location.latitude}
            longitude={selectedDestination.location.longitude}
            className="md:col-span-2"
          />
        )}

        {/* Budget & Expenses Section */}
        <div className="md:col-span-2 grid gap-4 border-t border-[var(--atlas-border)] pt-5 sm:grid-cols-3">
          <Input
            label="Budget limit"
            type="number"
            min={0}
            value={budgetLimit}
            onChange={e => setBudgetLimit(Number(e.target.value))}
          />
          <div className="flex flex-col gap-1.5">
            <label htmlFor="currency" className="text-sm font-medium">
              Currency
            </label>
            <select
              id="currency"
              value={currency}
              onChange={e => setCurrency(e.target.value)}
              className="h-10 rounded-panel border border-[var(--atlas-border)] bg-[var(--atlas-bg)] px-3 text-sm text-[var(--atlas-text)]"
            >
              <option>USD</option>
              <option>EUR</option>
              <option>GBP</option>
              <option>JPY</option>
              <option>INR</option>
            </select>
          </div>
          <div className="rounded-panel border border-[var(--atlas-border)] p-card">
            <p className="text-xs text-[var(--atlas-muted)]">Remaining</p>
            <p className={`mt-1 font-display text-xl font-semibold ${budgetLimit - spent < 0 ? 'text-atlas-sunset-500' : 'text-[var(--atlas-text)]'}`}>
              {currency} {Math.max(0, budgetLimit - spent).toLocaleString()}
            </p>
            <p className="mt-1 text-xs text-[var(--atlas-muted)]">
              {currency} {spent.toLocaleString()} spent
            </p>
          </div>
        </div>

        <div className="md:col-span-2">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-semibold">Expenses</h2>
            <Button type="button" variant="secondary" size="sm" onClick={addExpense}>
              Add expense
            </Button>
          </div>
          {expenses.length ? (
            <div className="mt-3 space-y-3">
              {expenses.map(expense => (
                <div
                  key={expense.id}
                  className="grid gap-2 rounded-panel border border-[var(--atlas-border)] p-card sm:grid-cols-[130px_1fr_100px_130px_auto]"
                >
                  <select
                    aria-label="Expense category"
                    value={expense.category}
                    onChange={e => updateExpense(expense.id, { category: e.target.value as Expense['category'] })}
                    className="h-10 rounded-panel border border-[var(--atlas-border)] bg-[var(--atlas-bg)] px-2 text-sm text-[var(--atlas-text)]"
                  >
                    <option value="stay">Stay</option>
                    <option value="transport">Transport</option>
                    <option value="food">Food</option>
                    <option value="activities">Activities</option>
                    <option value="shopping">Shopping</option>
                    <option value="other">Other</option>
                  </select>
                  <Input
                    label="Description"
                    hideLabel
                    value={expense.description}
                    onChange={e => updateExpense(expense.id, { description: e.target.value })}
                    placeholder="Description"
                  />
                  <Input
                    label="Amount"
                    hideLabel
                    type="number"
                    min={0}
                    value={expense.amount}
                    onChange={e => updateExpense(expense.id, { amount: Number(e.target.value) })}
                  />
                  <Input
                    label="Expense date"
                    hideLabel
                    type="date"
                    value={expense.date}
                    onChange={e => updateExpense(expense.id, { date: e.target.value })}
                  />
                  <Button type="button" variant="danger" size="sm" onClick={() => removeExpense(expense.id)}>
                    Remove
                  </Button>
                </div>
              ))}
            </div>
          ) : (
            <p className="mt-2 text-sm text-[var(--atlas-muted)]">No expenses recorded.</p>
          )}
        </div>

        {error && <p role="alert" className="text-sm text-atlas-sunset-500 md:col-span-2">{error}</p>}

        {/* Day-by-Day Itinerary Section */}
        {startDate && endDate && endDate > startDate && (
          <div className="md:col-span-2 border-t border-[var(--atlas-border)] pt-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-display text-lg font-semibold">Itinerary ({totalDays} {totalDays === 1 ? 'day' : 'days'})</h2>
              {selectedDestination && (
                <span className="text-xs text-[var(--atlas-muted)]">
                  Planning for {selectedDestination.name}, {selectedDestination.country}
                </span>
              )}
            </div>

            <div className="mt-4 space-y-5">
              {Array.from({ length: totalDays }, (_, index) => {
                const day = index + 1;
                const items = itinerary.filter(item => item.day === day);

                return (
                  <section key={day} className="rounded-panel border border-[var(--atlas-border)] p-card">
                    <div className="flex items-center justify-between">
                      <h3 className="font-semibold text-[var(--atlas-text)]">Day {day}</h3>
                      <Button type="button" variant="secondary" size="sm" onClick={() => addItem(day)}>
                        Add custom activity
                      </Button>
                    </div>

                    {/* Quick-add chips for exciting places */}
                    {allExcitingPlaces.length > 0 && (
                      <div className="mt-3 rounded-panel border border-[var(--atlas-border)]/60 bg-[var(--atlas-surface)] p-2.5">
                        <p className="text-xs font-medium text-[var(--atlas-muted)]">
                          💡 Quick-add exciting places for Day {day}:
                        </p>
                        <div className="mt-1.5 flex flex-wrap gap-1.5">
                          {allExcitingPlaces.map(place => {
                            const alreadyInThisDay = items.some(item => item.title.toLowerCase().trim() === place.toLowerCase().trim());
                            return (
                              <button
                                key={place}
                                type="button"
                                onClick={() => addExcitingPlaceToItinerary(place, day)}
                                className={`rounded px-2.5 py-1 text-xs font-medium transition-colors ${alreadyInThisDay
                                    ? 'border border-atlas-horizon-500/50 bg-atlas-horizon-600/20 text-atlas-horizon-400'
                                    : 'border border-[var(--atlas-border)] bg-[var(--atlas-bg)] text-[var(--atlas-text)] hover:border-atlas-horizon-400'
                                  }`}
                              >
                                {alreadyInThisDay ? '✓ ' : '+ '}
                                {place}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    )}

                    {items.length ? (
                      <div className="mt-3 space-y-3">
                        {items.map(item => (
                          <div key={item.id} className="grid gap-2 md:grid-cols-[100px_1fr_1fr_auto]">
                            <Input
                              label="Time"
                              hideLabel
                              value={item.time}
                              onChange={e => updateItem(item.id, { time: e.target.value })}
                              placeholder="09:30"
                            />
                            <Input
                              label="Activity"
                              hideLabel
                              value={item.title}
                              onChange={e => updateItem(item.id, { title: e.target.value })}
                              placeholder="Activity / Place"
                            />
                            <Input
                              label="Notes"
                              hideLabel
                              value={item.notes}
                              onChange={e => updateItem(item.id, { notes: e.target.value })}
                              placeholder="Notes & tips"
                            />
                            <Button
                              type="button"
                              variant="danger"
                              size="sm"
                              onClick={() => removeItem(item.id)}
                            >
                              Remove
                            </Button>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="mt-2 text-sm text-[var(--atlas-muted)]">
                        No activities planned yet for Day {day}. Click an exciting place above or click "Add custom activity".
                      </p>
                    )}
                  </section>
                );
              })}
            </div>
          </div>
        )}

        <div className="md:col-span-2 pt-2">
          <Button type="submit" size="lg" loading={saving}>
            {tripId ? 'Save changes' : 'Create trip'}
          </Button>
        </div>
      </form>
    </PageShell>
  );
}
