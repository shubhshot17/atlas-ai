import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Button, Card, CardBody, Input } from '@/components/ui';
import { PageShell } from '@/components/layout/PageShell';
import { paths } from '@/router/paths';

/**
 * Placeholder sign-in form. The fields are inert until authentication is
 * wired up, so the form is rendered non-submitting on purpose.
 */
export function LoginPage() {
  const navigate = useNavigate();
  const [email,setEmail] = useState('');
  const [password,setPassword] = useState('');
  const [error,setError] = useState('');
  const submit=(event:React.FormEvent)=>{event.preventDefault();if(!email.includes('@')||password.length<8){setError('Enter a valid email and a password of at least 8 characters.');return;}localStorage.setItem('atlasai-demo-user',JSON.stringify({email,name:email.split('@')[0]}));navigate(paths.dashboard);};
  return (
    <PageShell
      eyebrow="Account"
      title="Log in"
      description="Welcome back. Sign in to reach your trips and itineraries."
      className="max-w-xl"
    >
      <Card>
        <CardBody>
          <form onSubmit={submit} className="flex flex-col gap-4">
            <Input label="Email" type="email" autoComplete="email" placeholder="you@example.com" value={email} onChange={e=>setEmail(e.target.value)} />
            <Input label="Password" type="password" autoComplete="current-password" value={password} onChange={e=>setPassword(e.target.value)} />
            {error&&<p role="alert" className="text-sm text-atlas-sunset-500">{error}</p>}
            <Button type="submit" fullWidth>Enter demo</Button>
          </form>

          <p className="mt-4 text-xs">
            Demo only: no real account or password is created or verified.{' '}
            <Link to={paths.register} className="font-medium text-[var(--atlas-accent)] underline">
              create an account
            </Link>
            .
          </p>
        </CardBody>
      </Card>

    </PageShell>
  );
}
