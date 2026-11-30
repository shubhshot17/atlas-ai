import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Button, Card, CardBody, Input } from '@/components/ui';
import { PageShell } from '@/components/layout/PageShell';
import { paths } from '@/router/paths';

/**
 * Placeholder registration form. Inert until authentication is wired up.
 */
export function RegisterPage() {
  const navigate=useNavigate();const [name,setName]=useState('');const [email,setEmail]=useState('');const [password,setPassword]=useState('');const [error,setError]=useState('');
  const submit=(event:React.FormEvent)=>{event.preventDefault();if(!name.trim()||!email.includes('@')||password.length<8){setError('Complete every field with a valid email and 8-character password.');return;}localStorage.setItem('atlasai-demo-user',JSON.stringify({email,name:name.trim()}));navigate(paths.dashboard);};
  return (
    <PageShell
      eyebrow="Account"
      title="Create an account"
      description="Sign up to save destinations, plan trips, and share them with your travel companions."
      className="max-w-xl"
    >
      <Card>
        <CardBody>
          <form onSubmit={submit} className="flex flex-col gap-4">
            <Input label="Name" autoComplete="name" placeholder="Your name" value={name} onChange={e=>setName(e.target.value)} />
            <Input label="Email" type="email" autoComplete="email" placeholder="you@example.com" value={email} onChange={e=>setEmail(e.target.value)} />
            <Input
              label="Password"
              type="password"
              autoComplete="new-password"
              hint="At least 8 characters."
              value={password} onChange={e=>setPassword(e.target.value)}
            />
            {error&&<p role="alert" className="text-sm text-atlas-sunset-500">{error}</p>}
            <Button type="submit" fullWidth>Create demo account</Button>
          </form>

          <p className="mt-4 text-xs">
            Already have an account?{' '}
            <Link to={paths.login} className="font-medium text-[var(--atlas-accent)] underline">
              Log in
            </Link>
            .
          </p>
        </CardBody>
      </Card>

    </PageShell>
  );
}
