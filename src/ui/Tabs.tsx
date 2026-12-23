import { IconHall, IconPlay, IconToday, IconTopics } from './icons';

export function Tabs({ here }: { here: string }) {
  const tabs = [
    ['today', 'Today', IconToday],
    ['topics', 'Topics', IconTopics],
    ['play', 'Play', IconPlay],
    ['hall', 'Hall', IconHall],
  ] as const;
  return (
    <nav class="tabs" aria-label="Main">
      {tabs.map(([path, label, Icon]) => (
        <a key={path} href={`#/${path}`} aria-current={here === path ? 'page' : undefined}>
          <span class="tabmark"><Icon /></span>
          {label}
        </a>
      ))}
    </nav>
  );
}
