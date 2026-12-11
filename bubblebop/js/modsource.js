// modsource.js — hands Micatro's mods to Bubblebop's engine (Plans/BUBBLEBOP_MODS_PLAN.md). The engine does not import
// Micatro's mod loader itself: the server bundles the engine to replay runs for stars, and must not carry every mod's
// code (a modded run is practice and is never replayed there). The page, the tests and the tools import this file.
import { AVAILABLE } from '../../micatro/js/mods/index.js';
import { setModSource } from './engine.js';
setModSource(AVAILABLE);
