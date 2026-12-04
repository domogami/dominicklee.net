import { Link, type LinksFunction, type MetaFunction } from 'react-router';
import styles from '~/styles/take-the-stage.css?url';

const deckUrl = '/take-the-stage/deck/';
const deckTitle = 'My Mac, remapped';

export const links: LinksFunction = () => [{ rel: 'stylesheet', href: styles }];

export const meta: MetaFunction = () => [
  { title: `${deckTitle} · Take The Stage` },
  {
    name: 'description',
    content:
      'Dom Lee’s Take The Stage presentation on a keyboard-driven Mac, live system stats, and publishing selected Obsidian notes.',
  },
  {
    tagName: 'link',
    rel: 'canonical',
    href: 'https://dominicklee.net/take-the-stage/',
  },
];

export default function TakeTheStageRoute() {
  return (
    <main className='take-the-stage'>
      <div className='take-the-stage__page'>
        <header className='take-the-stage__header'>
          <div>
            <Link className='take-the-stage__home' to='/'>
              Notebook
            </Link>
            <p className='take-the-stage__series'>Take The Stage</p>
            <h1>{deckTitle}</h1>
          </div>
          <a className='take-the-stage__standalone' href={deckUrl}>
            Open deck on its own
          </a>
        </header>
        <iframe
          className='take-the-stage__deck'
          src={deckUrl}
          title={`${deckTitle} slides`}
          aria-describedby='take-the-stage-controls'
          allowFullScreen
        />
        <p className='take-the-stage__hint' id='take-the-stage-controls'>
          Click the slide, then press Space to advance. Use the deck controls
          for fullscreen.
        </p>
      </div>
    </main>
  );
}
