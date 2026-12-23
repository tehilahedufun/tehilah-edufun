import '@testing-library/jest-dom/vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';
import App from '../App';

describe('Tehilah EduFun End-to-End UI Flows', () => {
  beforeEach(() => {
    localStorage.clear();
  });
  it('renders Welcome page with brand tagline, 3 age worlds, and ₦6,000 + USD pricing', () => {
    render(<App />);
    expect(
      screen.getByRole('heading', { level: 1, name: /Where Learning Becomes an Adventure!/i })
    ).toBeInTheDocument();
    expect(screen.getAllByText(/Little Explorers/i).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/Bright Sparks/i).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/Young Achievers/i).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/₦6,000/i).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/\$4\.00 USD/i).length).toBeGreaterThan(0);
  });

  it('navigates into Child Learning World and keeps Teacher Studio out of child navigation bar', () => {
    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: /Start Exploring with TEE/i }));

    // Child navigation bar has child-facing sections
    const nav = screen.getByRole('navigation', { name: /Child learning sections/i });
    expect(nav).toHaveTextContent('My Learning World');
    expect(nav).toHaveTextContent('Play Zone');
    expect(nav).toHaveTextContent('Story Corner');
    expect(nav).toHaveTextContent('Trace & Write');
    expect(nav).toHaveTextContent('Music & Lullabies');
    expect(nav).toHaveTextContent('Ask & Answer');
    // Teacher Studio must NOT be inside the child navigation bar
    expect(nav).not.toHaveTextContent('Teacher Studio');
  });

  it('opens Play Zone and runs an interactive quiz game', () => {
    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: /Start Exploring with TEE/i }));
    fireEvent.click(screen.getByRole('button', { name: /^Play Zone$/i }));
    expect(screen.getByText(/Play Zone Adventure Park/i)).toBeInTheDocument();

    const playButtons = screen.getAllByRole('button', { name: /Play Now/i });
    expect(playButtons.length).toBeGreaterThanOrEqual(16);
    fireEvent.click(playButtons[0]);
    expect(screen.getByText(/Question 1 of/i)).toBeInTheDocument();
  });

  it('shows private Owner-Only gate before allowing access to Teacher Studio and loads studio cleanly', () => {
    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: /Teacher Studio \(Owner\)/i }));
    expect(screen.getByText(/Teacher Studio — Owner Only/i)).toBeInTheDocument();
    expect(screen.getByText(/no public admin signup/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Enter Teacher Studio \(Local Demo Owner\)/i }));
    expect(screen.getByText(/Tehilah EduFun Content Studio/i)).toBeInTheDocument();
  });

  it('signs in a demo parent smoothly into the Parent Dashboard without crashing', async () => {
    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: /Parent Sign In \/ Register/i }));
    fireEvent.click(screen.getByRole('button', { name: /Sign In to Parent Hub/i }));
    expect(await screen.findByText(/Your Child Profiles/i)).toBeInTheDocument();
  });
});
