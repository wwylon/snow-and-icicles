// Vue 3: call useSnow(options) in setup(); options may be a ref or reactive object and are applied live.
import { onMounted, onBeforeUnmount, watch, unref, isRef, isReactive } from 'vue';
import Snow from './snow.mjs';

export function useSnow(options) {
  const read = () => Object.assign({}, unref(options) || {});
  onMounted(() => { Snow.start(read()); });
  onBeforeUnmount(() => { Snow.destroy(); });
  if (isRef(options) || isReactive(options)) watch(options, () => Snow.set(read()), { deep: true });
}

export { Snow };
export default useSnow;
