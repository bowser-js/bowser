import type {
  CheckTree, ClientHints, EngineName, OSName, ParsedResult, PlatformType, VersionRule,
} from './types.js';
import browsersList from './parser-browsers.js';
import osList from './parser-os.js';
import platformsList from './parser-platforms.js';
import enginesList from './parser-engines.js';
import Utils from './utils.js';
import { BROWSER_MAP } from './constants.js';

// Lowercase getters stringify missing fields before converting them to lowercase.
export type NameResult<Name extends string, Lower extends boolean> = Lower extends true ? Lowercase<Name> | 'undefined' : Name | '';

export type CaseInsensitive<Name extends string, Input extends string> = Name | (Lowercase<Input> extends Lowercase<Name> ? Input : never);

// is() and satisfies() also pass custom names through to subclass overrides.
interface NameMatchers {
  isOS(name: string): boolean;
  isPlatform(name: string): boolean;
}

function isBrowserAlias(value: string): value is keyof typeof BROWSER_MAP {
  // eslint-disable-next-line prefer-object-has-own -- Object.hasOwn requires ES2022.
  return Object.prototype.hasOwnProperty.call(BROWSER_MAP, value);
}

/** Parses and caches each section of a user-agent string. */
class Parser {
  private readonly _ua: string;

  private readonly _hints: ClientHints | null;

  private parsedResult: Partial<ParsedResult>;

  constructor(
    UA: string,
    skipParsingOrHints: boolean | ClientHints | null = false,
    clientHints: ClientHints | null = null,
  ) {
    if (UA === void (0) || UA === null || UA === '') {
      throw new Error("UserAgent parameter can't be empty");
    }

    this._ua = UA;

    // Handle overloaded constructor: (UA, clientHints) or (UA, skipParsing, clientHints)
    let skipParsing = false;
    if (typeof skipParsingOrHints === 'boolean') {
      skipParsing = skipParsingOrHints;
      this._hints = clientHints;
    } else if (skipParsingOrHints != null && typeof skipParsingOrHints === 'object') {
      this._hints = skipParsingOrHints;
    } else {
      this._hints = null;
    }

    this.parsedResult = {};

    if (skipParsing !== true) {
      this.parse();
    }
  }

  getHints() {
    return this._hints;
  }

  hasBrand(brandName: string) {
    if (!this._hints || !Array.isArray(this._hints.brands)) {
      return false;
    }
    const brandLower = brandName.toLowerCase();
    return this._hints.brands.some(
      b => b.brand && b.brand.toLowerCase() === brandLower,
    );
  }

  getBrandVersion(brandName: string) {
    if (!this._hints || !Array.isArray(this._hints.brands)) {
      return undefined;
    }
    const brandLower = brandName.toLowerCase();
    // `Utils.find`, not `Array.prototype.find`: the latter is ES6, and `es5.js`
    // ships no polyfills, so it throws outright on the browsers that bundle
    // targets. Every other lookup in this file already goes through the helper.
    const brand = Utils.find(
      this._hints.brands,
      b => b.brand && b.brand.toLowerCase() === brandLower,
    );
    return brand ? brand.version : undefined;
  }

  getUA() {
    return this._ua;
  }

  test(regex: RegExp) {
    return regex.test(this._ua);
  }

  parseBrowser() {
    this.parsedResult.browser = {};

    const browserDescriptor = Utils.find(browsersList, (_browser) => {
      if (typeof _browser.test === 'function') {
        return _browser.test(this);
      }

      if (Array.isArray(_browser.test)) {
        return _browser.test.some(condition => this.test(condition));
      }

      throw new Error("Browser's test function is not valid");
    });

    if (browserDescriptor) {
      this.parsedResult.browser = browserDescriptor.describe(this.getUA(), this);
    }

    return this.parsedResult.browser;
  }

  getBrowser() {
    if (this.parsedResult.browser) {
      return this.parsedResult.browser;
    }

    return this.parseBrowser();
  }

  getBrowserName(toLowerCase?: boolean) {
    if (toLowerCase) {
      return String(this.getBrowser().name).toLowerCase() || '';
    }
    return this.getBrowser().name || '';
  }

  getBrowserVersion() {
    return this.getBrowser().version;
  }

  getOS() {
    if (this.parsedResult.os) {
      return this.parsedResult.os;
    }

    return this.parseOS();
  }

  parseOS() {
    this.parsedResult.os = {};

    const os = Utils.find(osList, (_os) => {
      if (typeof _os.test === 'function') {
        return _os.test(this);
      }

      if (Array.isArray(_os.test)) {
        return _os.test.some(condition => this.test(condition));
      }

      throw new Error("Browser's test function is not valid");
    });

    if (os) {
      this.parsedResult.os = os.describe(this.getUA());
    }

    return this.parsedResult.os;
  }

  getOSName<Lower extends boolean = false>(toLowerCase?: Lower): NameResult<OSName, Lower>;
  getOSName(toLowerCase?: boolean) {
    const { name } = this.getOS();

    if (toLowerCase) {
      return String(name).toLowerCase() || '';
    }

    return name || '';
  }

  getOSVersion() {
    return this.getOS().version;
  }

  getPlatform() {
    if (this.parsedResult.platform) {
      return this.parsedResult.platform;
    }

    return this.parsePlatform();
  }

  getPlatformType<Lower extends boolean = false>(toLowerCase?: Lower): NameResult<PlatformType, Lower>;
  getPlatformType(toLowerCase = false) {
    const { type } = this.getPlatform();

    if (toLowerCase) {
      return String(type).toLowerCase() || '';
    }

    return type || '';
  }

  parsePlatform() {
    this.parsedResult.platform = {};

    const platform = Utils.find(platformsList, (_platform) => {
      if (typeof _platform.test === 'function') {
        return _platform.test(this);
      }

      if (Array.isArray(_platform.test)) {
        return _platform.test.some(condition => this.test(condition));
      }

      throw new Error("Browser's test function is not valid");
    });

    if (platform) {
      this.parsedResult.platform = platform.describe(this.getUA());
    }

    return this.parsedResult.platform;
  }

  getEngine() {
    if (this.parsedResult.engine) {
      return this.parsedResult.engine;
    }

    return this.parseEngine();
  }

  getEngineName<Lower extends boolean = false>(toLowerCase?: Lower): NameResult<EngineName, Lower>;
  getEngineName(toLowerCase?: boolean) {
    if (toLowerCase) {
      return String(this.getEngine().name).toLowerCase() || '';
    }
    return this.getEngine().name || '';
  }

  parseEngine() {
    this.parsedResult.engine = {};

    const engine = Utils.find(enginesList, (_engine) => {
      if (typeof _engine.test === 'function') {
        return _engine.test(this);
      }

      if (Array.isArray(_engine.test)) {
        return _engine.test.some(condition => this.test(condition));
      }

      throw new Error("Browser's test function is not valid");
    });

    if (engine) {
      this.parsedResult.engine = engine.describe(this.getUA());
    }

    return this.parsedResult.engine;
  }

  parse(): ParsedParser {
    this.parseBrowser();
    this.parseOS();
    this.parsePlatform();
    this.parseEngine();

    return this as ParsedParser;
  }

  /** Returns a shallow copy of the sections parsed so far, initially empty for deferred parsers. */
  getResult(): Partial<ParsedResult> {
    return Utils.assign({}, this.parsedResult);
  }

  /**
   * Checks OS rules first, then platform rules, then browser rules.
   * Returns undefined if no rule applies. An array matches if any version matches.
   * @example parser.satisfies({ desktop: { chrome: ['~120', '>=125'] } })
   */
  satisfies(checkTree: CheckTree): boolean | undefined {
    const platformsAndOSes: Record<string, CheckTree> = {};
    let platformsAndOSCounter = 0;
    const browsers: Record<string, VersionRule> = {};
    let browsersCounter = 0;

    const allDefinitions = Object.keys(checkTree);

    allDefinitions.forEach((key) => {
      const currentDefinition = checkTree[key];
      if (typeof currentDefinition === 'string' || Array.isArray(currentDefinition)) {
        browsers[key] = currentDefinition;
        browsersCounter += 1;
      } else if (typeof currentDefinition === 'object') {
        platformsAndOSes[key] = currentDefinition;
        platformsAndOSCounter += 1;
      }
    });

    if (platformsAndOSCounter > 0) {
      const platformsAndOSNames = Object.keys(platformsAndOSes);
      const OSMatchingDefinition = Utils.find(platformsAndOSNames, name => (this as NameMatchers).isOS(name));

      if (OSMatchingDefinition) {
        const osResult = this.satisfies(platformsAndOSes[OSMatchingDefinition]);

        if (osResult !== void 0) {
          return osResult;
        }
      }

      const platformMatchingDefinition = Utils.find(
        platformsAndOSNames,
        name => (this as NameMatchers).isPlatform(name),
      );
      if (platformMatchingDefinition) {
        const platformResult = this.satisfies(platformsAndOSes[platformMatchingDefinition]);

        if (platformResult !== void 0) {
          return platformResult;
        }
      }
    }

    if (browsersCounter > 0) {
      const browserNames = Object.keys(browsers);
      const matchingDefinition = Utils.find(browserNames, name => (this.isBrowser(name, true)));

      if (matchingDefinition !== void 0) {
        return this.compareVersions(browsers[matchingDefinition]);
      }
    }

    return undefined;
  }

  isBrowser(browserName: string, includingAlias = false) {
    const defaultBrowserName = this.getBrowserName().toLowerCase();
    let browserNameLower = browserName.toLowerCase();

    if (includingAlias && isBrowserAlias(browserNameLower)) {
      browserNameLower = Utils.getBrowserTypeByAlias(browserNameLower).toLowerCase();
    }
    return browserNameLower === defaultBrowserName;
  }

  compareVersions(versionsOrVersion: VersionRule) {
    if (typeof versionsOrVersion === 'string') {
      return this.compareVersion(versionsOrVersion);
    }

    return versionsOrVersion.some(version => this.compareVersion(version));
  }

  compareVersion(version: string) {
    let expectedResults: (number | undefined)[] = [0];
    let comparableVersion = version;
    let isLoose = false;

    const currentBrowserVersion = this.getBrowserVersion();

    if (typeof currentBrowserVersion !== 'string') {
      return void 0;
    }

    if (version[0] === '>' || version[0] === '<') {
      comparableVersion = version.substr(1);
      if (version[1] === '=') {
        isLoose = true;
        comparableVersion = version.substr(2);
      } else {
        expectedResults = [];
      }
      if (version[0] === '>') {
        expectedResults.push(1);
      } else {
        expectedResults.push(-1);
      }
    } else if (version[0] === '=') {
      comparableVersion = version.substr(1);
    } else if (version[0] === '~') {
      isLoose = true;
      comparableVersion = version.substr(1);
    }

    return expectedResults.indexOf(
      Utils.compareVersions(currentBrowserVersion, comparableVersion, isLoose),
    ) > -1;
  }

  isOS<Input extends string>(osName: CaseInsensitive<OSName, Input>) {
    return this.getOSName(true) === String(osName).toLowerCase();
  }

  isPlatform<Input extends string>(platformType: CaseInsensitive<PlatformType, Input>) {
    return this.getPlatformType(true) === String(platformType).toLowerCase();
  }

  isEngine<Input extends string>(engineName: CaseInsensitive<EngineName, Input>) {
    return this.getEngineName(true) === String(engineName).toLowerCase();
  }

  /** Matches a browser, OS, or platform. Use isEngine() for engines. */
  is(anything: string, includingAlias = false) {
    return this.isBrowser(anything, includingAlias)
      || (this as NameMatchers).isOS(anything)
      || (this as NameMatchers).isPlatform(anything);
  }

  some(anythings: string[] = []) {
    return anythings.some(anything => this.is(anything));
  }
}

// All four sections exist once parse() has run, even for an unknown UA.
export interface ParsedParser extends Parser {
  getResult(): ParsedResult;
}

export default Parser;
