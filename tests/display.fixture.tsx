import { createRoot } from 'react-dom/client';
import { ProgressBar, ReplicaMark, Spinner } from '../src';

createRoot(document.body.appendChild(document.createElement('main'))).render(
  <>
    <Spinner label="Loading" />
    {['white', 'black'].map(background => (
      <div key={background} aria-label={background} role="group"
        style={{ display: 'flex', width: 'fit-content', background }}>
        <ReplicaMark inverted={background === 'black'} />
      </div>
    ))}
    {[-1, 25, 110].map(value => (
      <ProgressBar key={value} hideLabel aria-label={String(value)} value={value} />
    ))}
  </>,
);
