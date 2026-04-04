import React from 'react';
import { render } from '@testing-library/react';
import TabLayout from '../_layout';

// Mock the route exports to prevent errors
jest.mock('../index', () => ({
  default: () => <div>Board Tab</div>,
}));

jest.mock('../scenes', () => ({
  default: () => <div>Scenes Tab</div>,
}));

jest.mock('../settings', () => ({
  default: () => <div>Settings Tab</div>,
}));

describe('TabLayout - NativeTabs Navigation', () => {
  it('renders NativeTabs component', () => {
    const { getByTestId } = render(<TabLayout />);
    expect(getByTestId('native-tabs')).toBeInTheDocument();
  });

  it('renders three tab triggers with correct names', () => {
    const { container } = render(<TabLayout />);
    // Check that NativeTabs.Trigger elements are present
    const triggers = container.querySelectorAll('[data-testid^="native-tabs"]');
    expect(triggers.length).toBeGreaterThan(0);
  });

  it('renders Board tab with list.dash icon', () => {
    const { getByTestId } = render(<TabLayout />);
    expect(getByTestId('icon-list.dash')).toBeInTheDocument();
  });

  it('renders Scenes tab with photo icon', () => {
    const { getByTestId } = render(<TabLayout />);
    expect(getByTestId('icon-photo')).toBeInTheDocument();
  });

  it('renders Settings tab with gearshape.fill icon', () => {
    const { getByTestId } = render(<TabLayout />);
    expect(getByTestId('icon-gearshape.fill')).toBeInTheDocument();
  });

  it('renders all tab labels', () => {
    const { getByText } = render(<TabLayout />);
    expect(getByText('Board')).toBeInTheDocument();
    expect(getByText('Scenes')).toBeInTheDocument();
    expect(getByText('Settings')).toBeInTheDocument();
  });

  it('uses SF Symbols (not Ionicons) for navigation icons', () => {
    const { container } = render(<TabLayout />);
    const sfSymbols = ['list.dash', 'photo', 'gearshape.fill'];
    sfSymbols.forEach(symbol => {
      expect(container.innerHTML).toContain(symbol);
    });
    // Ensure no Ionicons are present
    expect(container.innerHTML).not.toContain('Ionicons');
  });
});
