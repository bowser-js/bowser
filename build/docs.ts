// Documentation entry point only. Parser and Utils are available via the source subpaths.
export { default as Bowser, parse, getParser, BROWSER_MAP, ENGINE_MAP, OS_MAP, PLATFORMS_MAP } from '../src/bowser.js';
export { default as Parser, type ParsedParser, type CaseInsensitive, type NameResult } from '../src/parser.js';
export { default as Utils } from '../src/utils.js';
export type {
  ClientHints, Details, BrowserDetails, OSDetails, EngineDetails, PlatformDetails, ParsedResult,
  OSName, OSVersionName, EngineName, PlatformType, PlatformVendor, VersionRule, ValueOf,
  CheckTree as checkTree,
} from '../src/types.js';
