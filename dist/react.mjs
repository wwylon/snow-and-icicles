// React: useSnow(options) hook, or <SnowEffect {...options} /> anywhere in the tree.
// The snow is one overlay for the whole page: it starts when the first user mounts and stops on unmount.
import { useEffect, useRef } from 'react';
import Snow from './snow.mjs';

export function useSnow(options) {
  const key = JSON.stringify(options || {});
  const started = useRef(false);
  useEffect(() => {
    Snow.start(options || {});
    started.current = true;
    return () => { Snow.destroy(); started.current = false; };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (started.current) Snow.set(options || {}); }, [key]); // eslint-disable-line react-hooks/exhaustive-deps
}

export function SnowEffect(props) {
  useSnow(props);
  return null;
}

export { Snow };
export default SnowEffect;
