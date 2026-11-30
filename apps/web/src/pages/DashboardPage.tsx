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
  const [sharingId,setSharingId] = useState('');
  const [inviteEmail,setInviteEmail] = useState('');
  const [inviteRole,setInviteRole] = useState<'viewer'|'editor'>('viewer');
  const [sharedUrl,setSharedUrl] = useState('');
  const load = () => { setLoading(true); setError(''); api.trips().then(r=>setTrips(r.data)).catch(e=>setError(e.message)).finally(()=>setLoading(false)); };
  useEffect(load,[]);
  const remove = async (id:string) => {
    if (!window.confirm('Delete this trip?')) return;
    await api.deleteTrip(id).catch(e=>setError(e.message));
    load();
  };
  const invite = async (event:React.FormEvent) => {
    event.preventDefault();
    if (!sharingId || !inviteEmail.includes('@')) { setError('Enter a valid collaborator email.'); return; }
    try {
      await api.addCollaborator(sharingId,{email:inviteEmail.trim(),role:inviteRole});
      setInviteEmail('');
      setSharingId('');
      load();
    } catch (e) {
      setError(e instanceof Error?e.message:'Could not add collaborator.');
    }
  };
  const removeCollaborator = async (tripId:string,email:string) => {
    try { await api.removeCollaborator(tripId,email); load(); }
    catch (e) { setError(e instanceof Error?e.message:'Could not remove collaborator.'); }
  };
  const enableShare=async(tripId:string)=>{
    try {
      const result=await api.enableShare(tripId);
      setSharedUrl(`${window.location.origin}${result.data.publicUrl}`);
      load();
    } catch(e) { setError(e instanceof Error?e.message:'Could not create share link.'); }
  };
  const revokeShare=async(tripId:string)=>{
    try { await api.revokeShare(tripId); setSharedUrl(''); load(); }
    catch(e) { setError(e instanceof Error?e.message:'Could not revoke share link.'); }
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
        <div className="mt-5 border-t border-[var(--atlas-border)] pt-4">
          <div className="flex items-center justify-between"><h3 className="font-semibold">Collaborators</h3><Button type="button" variant="secondary" size="sm" onClick={()=>setSharingId(sharingId===trip.id?'':trip.id)}>Share</Button></div>
          {trip.collaborators?.length?<ul className="mt-3 space-y-2">{trip.collaborators.map(collaborator=><li key={collaborator.email} className="flex items-center justify-between gap-2 text-sm"><span>{collaborator.email} · {collaborator.role}</span><Button type="button" variant="ghost" size="sm" onClick={()=>removeCollaborator(trip.id,collaborator.email)}>Remove</Button></li>)}</ul>:<p className="mt-2 text-xs text-[var(--atlas-muted)]">Only you have access.</p>}
          {sharingId===trip.id&&<form onSubmit={invite} className="mt-3 grid gap-2 sm:grid-cols-[1fr_120px_auto]"><input aria-label="Collaborator email" type="email" value={inviteEmail} onChange={e=>setInviteEmail(e.target.value)} placeholder="traveler@example.com" className="h-10 rounded-panel border border-[var(--atlas-border)] bg-[var(--atlas-bg)] px-3" /><select aria-label="Collaborator role" value={inviteRole} onChange={e=>setInviteRole(e.target.value as 'viewer'|'editor')} className="h-10 rounded-panel border border-[var(--atlas-border)] bg-[var(--atlas-bg)] px-2"><option value="viewer">Viewer</option><option value="editor">Editor</option></select><Button type="submit" size="sm">Invite</Button></form>}
        </div>
        <div className="mt-4 border-t border-[var(--atlas-border)] pt-4">
          <h3 className="font-semibold">Public trip link</h3>
          {trip.shareToken ? <div className="mt-2 flex flex-col gap-2"><a href={`/share/${trip.shareToken}`} target="_blank" rel="noreferrer" className="break-all text-sm text-[var(--atlas-accent)] underline">{window.location.origin}/share/{trip.shareToken}</a><Button type="button" variant="danger" size="sm" onClick={()=>revokeShare(trip.id)}>Revoke link</Button></div> : <div className="mt-2"><Button type="button" variant="secondary" size="sm" onClick={()=>enableShare(trip.id)}>Create public link</Button></div>}
          {sharedUrl&&<p className="mt-2 text-xs text-[var(--atlas-muted)]">Public link ready to share.</p>}
        </div>
      </Card>)}</div></> : <EmptyState icon="✈️" title="No trips yet" description="Create a trip and it will appear here with dates, travelers, and an estimate." action={<Link to={paths.planTrip}><Button>Create your first trip</Button></Link>} />}
    </PageShell>
  );
}
