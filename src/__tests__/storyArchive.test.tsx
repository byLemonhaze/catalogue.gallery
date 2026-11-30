import { afterEach, expect, it } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { ArticleList } from '../components/ArticleList';
import type { ArticleRecord } from '../types/article';

const articles: ArticleRecord[] = Array.from({ length: 13 }, (_, index) => ({
    id: 'story-' + index,
    title: index === 0 ? 'Bård Ionson' : 'Work ' + index,
    excerpt: 'From the archive',
    content: '',
    date: index === 12 ? '' : `November ${25 - index}, 2026`,
    type: 'Article',
    author: 'CATALOGUE',
    thumbnailUrl: '/logo.png',
    source: 'legacy',
}));

function openIndex(path = '/stories/') {
    return render(<MemoryRouter initialEntries={[path]}><ArticleList articles={articles}/></MemoryRouter>);
}

afterEach(cleanup);

it('links to a shareable slice of the archive and keeps the featured stories searchable', () => {
    openIndex('/stories/?page=2');
    expect(screen.getByText('9–11 of 11 stories')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Work 10' })).toHaveAttribute('href', '/stories/story-10/');
    fireEvent.change(screen.getByRole('searchbox'), { target: { value: 'bard' } });
    expect(screen.getByText('1 story')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Preview Bård Ionson' })).toBeInTheDocument();
});

it('includes undated legacy articles and reveals an excerpt without leaving the index', () => {
    openIndex();
    fireEvent.change(screen.getByLabelText('Browse by date'), { target: { value: 'undated' } });
    const toggle = screen.getByRole('button', { name: 'Preview Work 12' });
    fireEvent.click(toggle);
    expect(toggle).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByRole('link', { name: 'Read story' })).toHaveAttribute('href', '/stories/story-12/');
    fireEvent.click(toggle);
    expect(toggle).toHaveAttribute('aria-expanded', 'false');
});
