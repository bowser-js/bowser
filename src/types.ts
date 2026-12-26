import type Parser from './parser.js';
import type Utils from './utils.js';
import type { ENGINE_MAP, OS_MAP, PLATFORMS_MAP } from './constants.js';

export type ValueOf<T> = T[keyof T];

export type OSName = ValueOf<typeof OS_MAP>;
export type PlatformType = ValueOf<typeof PLATFORMS_MAP>;
export type EngineName = ValueOf<typeof ENGINE_MAP>;

export type OSVersionName = NonNullable<ReturnType<
  typeof Utils.getWindowsVersionName | typeof Utils.getMacOSVersionName | typeof Utils.getAndroidVersionName
>>;

export type PlatformVendor = 'Amazon'
  | 'Anthropic'
  | 'Apple'
  | 'Baidu'
  | 'Bing'
  | 'BlackBerry'
  | 'Diffbot'
  | 'DuckDuckGo'
  | 'Google'
  | 'Huawei'
  | 'Internet Archive'
  | 'Line'
  | 'Meta'
  | 'Microsoft'
  | 'Nexus'
  | 'Nokia'
  | 'OpenAI'
  | 'Perplexity AI'
  | 'Pingdom'
  | 'Slack'
  | 'Webz.io'
  | 'Yahoo'
  | 'Yandex'
  | 'You.com';

export interface ClientHints {
  brands?: { brand: string; version: string }[];
  mobile?: boolean;
  platform?: string;
  platformVersion?: string;
  architecture?: string;
  model?: string;
  wow64?: boolean;
}

export interface Details {
  name?: string;
  version?: string;
}

export type BrowserDetails = Details;

export interface OSDetails extends Details {
  name?: OSName;
  versionName?: OSVersionName;
}

export interface EngineDetails extends Details {
  name?: EngineName;
}

export interface PlatformDetails {
  type?: PlatformType;
  vendor?: PlatformVendor;
  model?: string;
}

export interface ParsedResult {
  browser: BrowserDetails;
  os: OSDetails;
  platform: PlatformDetails;
  engine: EngineDetails;
}

export type VersionRule = string | string[];

export interface CheckTree {
  [key: string]: VersionRule | CheckTree;
}

export interface Descriptor<T, ExtraArgs extends unknown[] = []> {
  test: RegExp[] | ((parser: Parser) => boolean);
  describe(ua: string, ...args: ExtraArgs): T;
}
