import { render, screen } from '@testing-library/react';
import { expect, test } from 'vitest';
import Comment from './Comment';

function comment(body) {
  return { id: 1, body, created_at: '2026-12-18T10:00:00Z', user: { id: 2, name: 'Aicha' } };
}

test('a script in a comment is shown as text, never executed', () => {
  const evil = '<img src=x onerror=alert(1)>';
  const { container } = render(<Comment comment={comment(evil)} />);

  expect(screen.getByText(evil)).toBeInTheDocument(); // displayed as text
  expect(container.querySelector('img')).toBeNull(); // no element was created
});

test('html tags in a comment do not create elements', () => {
  const { container } = render(<Comment comment={comment('<b onmouseover=alert(1)>hover</b><script>alert(2)</script>')} />);

  expect(container.querySelector('b')).toBeNull();
  expect(container.querySelector('script')).toBeNull();
});

test('the seller name is shown as text too', () => {
  const evil = { ...comment('hello'), user: { id: 3, name: '<i>Mallory</i>' } };
  const { container } = render(<Comment comment={evil} />);

  expect(container.querySelector('i')).toBeNull();
  expect(screen.getByText('<i>Mallory</i>')).toBeInTheDocument();
});
