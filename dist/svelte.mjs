// Svelte: <svelte:body use:snow={{ preset: 'gentle' }} /> or on any element; options update live.
import Snow from './snow.mjs';

export function snow(node, options) {
  Snow.start(options || {});
  return {
    update(next) { Snow.set(next || {}); },
    destroy() { Snow.destroy(); }
  };
}

export { Snow };
export default snow;
