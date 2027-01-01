import { useEffect, useRef } from 'react';
import { createFilm } from './filmPlayer';

export function HeroFilm({ frame, onReady, onFrame }) {
  const box = useRef(null);
  const film = useRef(null);

  useEffect(() => {
    film.current = createFilm(box.current, { base: import.meta.env.BASE_URL, onReady, onFrame });
    return () => film.current.destroy();
  }, [onReady, onFrame]);

  useEffect(() => { film.current.seek(frame); }, [frame]);

  return <div ref={box} className="absolute inset-0 overflow-hidden pointer-events-none" aria-hidden="true" />;
}
