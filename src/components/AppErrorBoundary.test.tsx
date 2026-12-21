import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import AppErrorBoundary from './AppErrorBoundary';

afterEach(() => { cleanup(); vi.restoreAllMocks(); });

describe('AppErrorBoundary', () => {
  it('shows a generic recovery screen without displaying exception details', () => {
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
    const BrokenPage = () => { throw new Error('internal detail with private data'); };
    render(<AppErrorBoundary><BrokenPage /></AppErrorBoundary>);

    expect(screen.getByRole('alert')).toHaveTextContent('Esta página não carregou');
    expect(screen.getByRole('link', { name: 'Voltar para a rádio' })).toHaveAttribute('href', '/');
    expect(screen.getByRole('alert').textContent).not.toContain('internal detail with private data');
  });
});
