import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { Button } from '@/components/ui';

describe('Button', () => {
  it('renders and executes a click action', async () => {
    const onClick=vi.fn();
    const user=userEvent.setup();
    render(<Button onClick={onClick}>Continue</Button>);
    await user.click(screen.getByRole('button',{name:'Continue'}));
    expect(onClick).toHaveBeenCalledOnce();
  });

  it('uses an announced loading state and disables interaction', () => {
    render(<Button loading>Saving</Button>);
    expect(screen.getByRole('button',{name:'Saving'})).toBeDisabled();
    expect(screen.getByRole('button',{name:'Saving'})).toHaveAttribute('aria-busy','true');
  });
});
