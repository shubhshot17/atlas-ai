import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { MemoryRouter } from 'react-router-dom';
import { PlanTripPage } from '@/pages/PlanTripPage';

vi.mock('@/components/maps/DestinationMap', () => ({
  DestinationMap: ({ name, country }: { name: string; country: string }) => (
    <div data-testid="destination-map">
      Map of {name}, {country}
    </div>
  ),
}));

describe('PlanTripPage', () => {
  it('renders country selector to roam and shows Rome, Italy with exciting places', async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter initialEntries={['/plan']}>
        <PlanTripPage />
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(screen.getByLabelText(/Country to roam/i)).toBeInTheDocument();
    });

    const countrySelect = screen.getByLabelText(/Country to roam/i);
    expect(within(countrySelect).getByRole('option', { name: /Italy/i })).toBeInTheDocument();

    await user.selectOptions(countrySelect, 'Italy');

    await waitFor(() => {
      expect(screen.getByText(/Exciting places to visit in Rome, Italy/i)).toBeInTheDocument();
    });

    expect(screen.getByText(/Roam the Colosseum and Roman Forum/i)).toBeInTheDocument();
    expect(screen.getByText(/Toss a coin into Trevi Fountain/i)).toBeInTheDocument();
  });

  it('allows setting dates and adding an exciting place to day itinerary', async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter initialEntries={['/plan?destination=dst_rome']}>
        <PlanTripPage />
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(screen.getByText(/Exciting places to visit in Rome, Italy/i)).toBeInTheDocument();
    });

    const startDate = screen.getByLabelText(/Start date/i);
    const endDate = screen.getByLabelText(/End date/i);

    await user.type(startDate, '2027-05-10');
    await user.type(endDate, '2027-05-12');

    await waitFor(() => {
      expect(screen.getByText(/Itinerary \(3 days\)/i)).toBeInTheDocument();
    });

    const addButtons = screen.getAllByRole('button', { name: /\+ Add to day/i });
    expect(addButtons.length).toBeGreaterThan(0);

    await user.click(addButtons[0]);

    await waitFor(() => {
      expect(screen.getByText(/Scheduled in Day 1/i)).toBeInTheDocument();
    });
  });

  it('allows adding custom places to roam and visit', async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter initialEntries={['/plan?destination=dst_rome']}>
        <PlanTripPage />
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(screen.getByText(/Exciting places to visit in Rome, Italy/i)).toBeInTheDocument();
    });

    const customInput = screen.getByPlaceholderText(/Add another exciting place or hidden spot to roam/i);
    await user.type(customInput, 'Borghese Secret Gardens');

    const addCustomBtn = screen.getByRole('button', { name: /\+ Add custom place/i });
    await user.click(addCustomBtn);

    await waitFor(() => {
      expect(screen.getByText('Borghese Secret Gardens')).toBeInTheDocument();
    });
  });
});
