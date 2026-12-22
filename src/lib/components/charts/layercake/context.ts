import { getLayerCakeContext } from 'layercake';

/** A d3 scale as exposed by LayerCake: callable, plus the bits our axes need. */
interface Scale {
	(value: unknown): number;
	ticks?: (count: number) => unknown[];
	domain?: () => unknown[];
	bandwidth?: () => number;
}

/**
 * The subset of the `LayerCake` context our chart layers read, typed more strictly than the library does.
 * `T` is the datum shape — `{ date, value }` for time series, `{ label, value }` for categories.
 */
export interface LayerCakeContext<T> {
	data: T[];
	xGet: (d: T) => number;
	yGet: (d: T) => number;
	xScale: Scale;
	yScale: Scale;
	width: number;
	height: number;
}

/** Destructuring the result copies the values, and the copies never update. */
export function layerCake<T>(): LayerCakeContext<T> {
	return getLayerCakeContext();
}
