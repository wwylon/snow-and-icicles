import type { SnowOptions, SnowAPI } from './snow';
export declare function snow(node: Element, options?: SnowOptions): { update(next?: SnowOptions): void; destroy(): void };
export declare const Snow: SnowAPI;
export default snow;
