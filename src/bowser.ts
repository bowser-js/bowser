/*!
 * Bowser - a browser detector
 * https://github.com/bowser-js/bowser
 * MIT License | (c) Dustin Diaz 2012-2015
 * MIT License | (c) Denis Demchenko 2015-2026
 */
import type { ClientHints, ParsedResult } from './types.js';
import Parser, { type ParsedParser } from './parser.js';
import {
  BROWSER_MAP,
  ENGINE_MAP,
  OS_MAP,
  PLATFORMS_MAP,
} from './constants.js';

/** Creates parsers and parses user-agent strings. */
class Bowser {
  /**
   * Pass true to defer parsing until a section is requested.
   * @example Bowser.getParser(ua, true, clientHints)
   */
  static getParser(UA: string, skipParsingOrHints?: false | ClientHints | null, clientHints?: ClientHints | null): ParsedParser;
  static getParser(UA: string, skipParsingOrHints?: boolean | ClientHints | null, clientHints?: ClientHints | null): Parser;
  static getParser(
    UA: string,
    skipParsingOrHints: boolean | ClientHints | null = false,
    clientHints: ClientHints | null = null,
  ) {
    if (typeof UA !== 'string') {
      throw new Error('UserAgent should be a string');
    }
    return new Parser(UA, skipParsingOrHints, clientHints);
  }

  /** Parses all four sections immediately. */
  static parse(UA: string, clientHints: ClientHints | null = null): ParsedResult {
    // Passing hints as the second argument always runs all four parsers.
    return (new Parser(UA, clientHints)).getResult() as ParsedResult;
  }

  static get BROWSER_MAP() {
    return BROWSER_MAP;
  }

  static get ENGINE_MAP() {
    return ENGINE_MAP;
  }

  static get OS_MAP() {
    return OS_MAP;
  }

  static get PLATFORMS_MAP() {
    return PLATFORMS_MAP;
  }
}

export default Bowser;
export const { parse, getParser } = Bowser;
// Named too, so `import * as Bowser` has every member the UMD build has.
export {
  BROWSER_MAP,
  ENGINE_MAP,
  OS_MAP,
  PLATFORMS_MAP,
};
