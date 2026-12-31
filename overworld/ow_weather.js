// ow_weather.js — the sky over the map you are on: what it is, what changes it, and what a battle there makes of it.
//
// Four things decide it, as in Emerald (field_weather, coord_event_weather.c):
//   the map's own `weather`, read on every arrival;
//   the marks on the ground that change it as you walk (`coord_events` of type 'weather'): ROUTE 119's rain belt,
//   ROUTE 113's ash, ROUTE 120's rain between two dry ends;
//   a script's `setweather` (ROUTE 111's desert, MT. PYRE's fog, SOOTOPOLIS under the downpour);
//   and the day, for the two routes whose rain comes and goes.
// What it looks like is ow_render.js's drawWeather. It is saved with where you stand, so a reload in the rain is in the rain.
import { world } from './ow_core.js';
import { brotherOn, isUnovaRoad, unovaLegend } from './ow_unova_legends.js';
import { POS_KEY } from './ow_input.js';
import { S } from './ow_state.js';
import { safeLoad, safeSave } from './safestore.js';
import { isMapTypeOutdoors, localDay } from './time_events.js';

// field_weather_util.c's sWeatherCycleRoute119 / 123: a day each, round and round
const CYCLE = {
	ROUTE119_CYCLE: ['SUNNY', 'RAIN', 'RAIN_THUNDERSTORM', 'RAIN'],
	ROUTE123_CYCLE: ['SUNNY', 'SUNNY', 'RAIN', 'SUNNY'],
};
// the sky's name -> the look drawn over the map. What is not here (SUNNY, INSIDE, NONE) is a clear sky.
const LOOK = {
	RAIN: 'rain', RAIN_THUNDERSTORM: 'storm', DOWNPOUR: 'downpour', ABNORMAL: 'downpour', SANDSTORM: 'sandstorm',
	SNOW: 'snow', HAIL: 'hail', VOLCANIC_ASH: 'ash', FOG_HORIZONTAL: 'fog', FOG_DIAGONAL: 'fog',
	UNDERWATER_BUBBLES: 'bubbles', SHADE: 'shade', SUNNY_CLOUDS: 'clouds',
};
// ...and the look -> the battle engine's word for it. Ash, fog, shade and cloud do nothing to a battle.
const BATTLE = { rain: 'rain', storm: 'rain', downpour: 'rain', sandstorm: 'sand', snow: 'hail', hail: 'hail' };
// a map whose data says nothing: Crystal kept no weather, and MT. SILVER's climb has had hail since Gen 4
const OWN = { MAP_SILVER_CAVE_OUTSIDE: 'HAIL' };

const bare = name => String(name || '').replace(/^(COORD_EVENT_)?WEATHER_/, '');
const ownSky = () => OWN[world.current?.map?.id] || bare(world.current?.map?.weather) || 'NONE';

export function mapWeatherNow() {
	const sky = CYCLE[S.sky]?.[localDay() % 4] || S.sky;
	return LOOK[sky] || null;
}
export const battleWeatherNow = () => BATTLE[mapWeatherNow()] || null;

// a script's `setweather`, or a mark on the ground. It goes into the saved position too: that was written as you
// arrived, before the map's scripts had their say.
export function setSky(name) {
	S.sky = bare(name) || 'NONE';
	const pos = safeLoad(POS_KEY, null);
	if (pos && pos.map === world.current?.name && pos.sky !== S.sky && !S.factoryStandalone && !window.__followTest) safeSave(POS_KEY, { ...pos, sky: S.sky });
}
// a new map: its own sky, until something here changes it
export function arriveSky() { S.sky = ownSky(); }
/** A legendary of UNOVA was caught at home, or fainted: the weather it brought goes with it (`end`: its row, or the end a saved battle was given) */
export function skyAfter(end) {
	const e = end?.ko && unovaLegend(end.species);
	if (e?.sky) setSky(brotherOn(world.current?.name)?.sky || ownSky());
}
// `special SetRoute119Weather` / `SetRoute123Weather`: out of a building (there is one, in the rain) and into the cycle
export function skyOutOfDoors(name) { if (world.lastWarpSource && !isMapTypeOutdoors(world.lastWarpSource.mapType)) setSky(name); }
// The page was loaded with you standing here. Called when the map's scripts have run: the saved sky stands. A position
// saved before skies were has none, and the two cycling routes are then taken to be in their rain belt.
export function resumeSky(saved) {
	const cycle = `${String(world.current?.name || '').replace(/^Hoenn2_/, '').toUpperCase()}_CYCLE`;
	// (a road of UNOVA's brothers has the sky of the one who is on it, or its own, which the map has set by now)
	const here = world.current?.name, brother = brotherOn(here);
	if (brother) setSky(brother.sky);
	else if (saved?.sky && saved.map === here && !isUnovaRoad(here)) setSky(saved.sky);
	else if (CYCLE[cycle]) setSky(cycle);
}
