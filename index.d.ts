import type BowserAPI from './src/bowser.js';
import type ParserInstance from './src/parser.js';
import type * as Types from './src/types.js';

export = Bowser;
export as namespace Bowser;

declare namespace Bowser {
  type ClientHints = Types.ClientHints;

  const getParser: typeof BowserAPI.getParser;
  const parse: typeof BowserAPI.parse;
  const BROWSER_MAP: typeof BowserAPI.BROWSER_MAP;
  const ENGINE_MAP: typeof BowserAPI.ENGINE_MAP;
  const OS_MAP: typeof BowserAPI.OS_MAP;
  const PLATFORMS_MAP: typeof BowserAPI.PLATFORMS_MAP;

  namespace Parser {
    type Parser = ParserInstance;
    type ParsedResult = Types.ParsedResult;
    type Details = Types.Details;
    type BrowserDetails = Types.ParsedResult['browser'];
    type EngineDetails = Types.ParsedResult['engine'];
    type OSDetails = Types.OSDetails;
    type PlatformDetails = Types.PlatformDetails;
    type OSName = Types.OSName;
    type OSVersionName = Types.OSVersionName;
    type PlatformType = Types.PlatformType;
    type PlatformVendor = Types.PlatformVendor;
    type EngineName = Types.EngineName;
    type checkTree = Types.CheckTree;
  }
}
