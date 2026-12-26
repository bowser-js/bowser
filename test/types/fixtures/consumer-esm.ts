// An ES module consumer: default plus named imports, types imported as types.
// This is `moduleResolution: node16` (from ESM), `nodenext` and `bundler`.
import Bowser, { parse, getParser, BROWSER_MAP, ENGINE_MAP, OS_MAP, PLATFORMS_MAP } from 'bowser';
import type { ParsedResult, Parser, ClientHints, checkTree, OSName, EngineName, PlatformType, PlatformVendor, OSVersionName } from 'bowser';
// The namespace import the README documents for TypeScript: it must offer
// everything the CommonJS `export =` namespace does.
import * as BowserNS from 'bowser';

const UA = 'Mozilla/5.0 (Macintosh) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36';

const result: ParsedResult = parse(UA);
const parser: Parser = getParser(UA);
const tree: checkTree = { chrome: '>100' };
const satisfies: boolean | undefined = parser.satisfies(tree);
const comparison: boolean | undefined = parser.compareVersion('>100');
// @ts-expect-error A browser without a detected version returns undefined.
const definiteComparison: boolean = parser.compareVersion('>100');
const complete: ParsedResult = getParser(UA).getResult();
const deferred = getParser(UA, true);
// @ts-expect-error A deferred parser starts with an empty result.
const incomplete: ParsedResult = deferred.getResult();
const parsedLater: ParsedResult = deferred.parse().getResult();
// @ts-expect-error An unrecognized OS has no version.
const osVersion: string = parser.getOSVersion();
const os: OSName | undefined = result.os.name;
const release: OSVersionName | undefined = result.os.versionName;
const vendor: PlatformVendor | undefined = result.platform.vendor;
const platform: PlatformType | undefined = result.platform.type;
const engine: EngineName | undefined = result.engine.name;
const osName: OSName | '' = parser.getOSName();
const platformType: PlatformType | '' = parser.getPlatformType(false);
const engineName: Lowercase<EngineName> | 'undefined' = parser.getEngineName(true);
parser.isOS('mAcOs');
parser.isPlatform('DESKTOP');
parser.isEngine('WebKit');
// @ts-expect-error A platform is not an OS.
parser.isOS('desktop');
// @ts-expect-error A vendor is not a platform.
parser.isPlatform('Apple');
// @ts-expect-error A browser is not an engine.
parser.isEngine('Chrome');
// @ts-expect-error Only known vendor names are returned.
const invalidVendor: PlatformVendor = 'Unknown';
// @ts-expect-error Version names come from the OS version lookup functions.
const invalidRelease: OSVersionName = 'Unknown';
const anyMatch: boolean = parser.some();
const versions: boolean | undefined = parser.compareVersions(['~120', '>121']);
parser.satisfies({ desktop: { macos: { chrome: ['~120', '>121'] } } });
// @ts-expect-error Versions are strings, including inside nested rules.
parser.satisfies({ desktop: { chrome: [120] } });
const hints: ClientHints = { mobile: false };
const maps: Array<Record<string, string>> = [
  Bowser.BROWSER_MAP, BROWSER_MAP, ENGINE_MAP, OS_MAP, PLATFORMS_MAP,
];

const nsResult: BowserNS.Parser.ParsedResult = BowserNS.parse(UA);
const nsParser: BowserNS.Parser.Parser = BowserNS.getParser(UA);
const nsHints: BowserNS.ClientHints = { mobile: false };
const nsMaps: Array<Record<string, string>> = [
  BowserNS.BROWSER_MAP, BowserNS.ENGINE_MAP, BowserNS.OS_MAP, BowserNS.PLATFORMS_MAP,
];

export { result, satisfies, hints, maps, nsResult, nsParser, nsHints, nsMaps };
