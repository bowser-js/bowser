import { BROWSER_MAP, BROWSER_ALIASES_MAP } from './constants.js';

export default class Utils {
  static getFirstMatch(regexp: RegExp, ua: string) {
    const match = ua.match(regexp);
    return (match && match.length > 0 && match[1]) || '';
  }

  static getSecondMatch(regexp: RegExp, ua: string) {
    const match = ua.match(regexp);
    return (match && match.length > 1 && match[2]) || '';
  }

  static matchAndReturnConst<T>(regexp: RegExp, ua: string, _const: T) {
    if (regexp.test(ua)) {
      return _const;
    }
    return void (0);
  }

  // Scan in order to avoid polynomial backtracking on repeated Macintosh and FxiOS tokens.
  static isFirefoxOnIpad(ua: string) {
    const macIndex = ua.indexOf('Macintosh');
    if (macIndex === -1) {
      return false;
    }
    const fxiosIndex = ua.indexOf(' FxiOS', macIndex + 'Macintosh'.length);
    return fxiosIndex !== -1 && ua.indexOf('/', fxiosIndex + ' FxiOS'.length) !== -1;
  }

  static getWindowsVersionName(version: string) {
    switch (version) {
      case 'NT': return 'NT';
      case 'XP': return 'XP';
      case 'NT 5.0': return '2000';
      case 'NT 5.1': return 'XP';
      case 'NT 5.2': return '2003';
      case 'NT 6.0': return 'Vista';
      case 'NT 6.1': return '7';
      case 'NT 6.2': return '8';
      case 'NT 6.3': return '8.1';
      case 'NT 10.0': return '10';
      default: return undefined;
    }
  }

  static getMacOSVersionName(version: string) {
    const v = version.split('.').splice(0, 2).map(s => parseInt(s, 10) || 0);
    v.push(0);
    const major = v[0];
    const minor = v[1];

    if (major === 10) {
      switch (minor) {
        case 5: return 'Leopard';
        case 6: return 'Snow Leopard';
        case 7: return 'Lion';
        case 8: return 'Mountain Lion';
        case 9: return 'Mavericks';
        case 10: return 'Yosemite';
        case 11: return 'El Capitan';
        case 12: return 'Sierra';
        case 13: return 'High Sierra';
        case 14: return 'Mojave';
        case 15: return 'Catalina';
        default: return undefined;
      }
    }

    switch (major) {
      case 11: return 'Big Sur';
      case 12: return 'Monterey';
      case 13: return 'Ventura';
      case 14: return 'Sonoma';
      case 15: return 'Sequoia';
      default: return undefined;
    }
  }

  static getAndroidVersionName(version: string) {
    const v = version.split('.').splice(0, 2).map(s => parseInt(s, 10) || 0);
    v.push(0);
    if (v[0] === 1 && v[1] < 5) return undefined;
    if (v[0] === 1 && v[1] < 6) return 'Cupcake';
    if (v[0] === 1 && v[1] >= 6) return 'Donut';
    if (v[0] === 2 && v[1] < 2) return 'Eclair';
    if (v[0] === 2 && v[1] === 2) return 'Froyo';
    if (v[0] === 2 && v[1] > 2) return 'Gingerbread';
    if (v[0] === 3) return 'Honeycomb';
    if (v[0] === 4 && v[1] < 1) return 'Ice Cream Sandwich';
    if (v[0] === 4 && v[1] < 4) return 'Jelly Bean';
    if (v[0] === 4 && v[1] >= 4) return 'KitKat';
    if (v[0] === 5) return 'Lollipop';
    if (v[0] === 6) return 'Marshmallow';
    if (v[0] === 7) return 'Nougat';
    if (v[0] === 8) return 'Oreo';
    if (v[0] === 9) return 'Pie';
    return undefined;
  }

  static getVersionPrecision(version: string) {
    return version.split('.').length;
  }

  // Loose comparison stops at the shorter version's precision, so 1.10.2 matches 1.10.
  /* eslint consistent-return: 1 */
  static compareVersions(versionA: string, versionB: string, isLoose = false) {
    // 1) get common precision for both versions, for example for "10.0" and "9" it should be 2
    const versionAPrecision = Utils.getVersionPrecision(versionA);
    const versionBPrecision = Utils.getVersionPrecision(versionB);

    let precision = Math.max(versionAPrecision, versionBPrecision);
    let lastPrecision = 0;

    const chunks = Utils.map([versionA, versionB], (version) => {
      const delta = precision - Utils.getVersionPrecision(version);

      // 2) "9" -> "9.0" (for precision = 2)
      const paddedVersion = version + new Array(delta + 1).join('.0');

      // 3) "9.0" -> ["000000000"", "000000009"]
      return Utils.map(paddedVersion.split('.'), chunk => new Array(20 - chunk.length).join('0') + chunk).reverse();
    });

    // adjust precision for loose comparison
    if (isLoose) {
      lastPrecision = precision - Math.min(versionAPrecision, versionBPrecision);
    }

    // iterate in reverse order by reversed chunks array
    precision -= 1;
    while (precision >= lastPrecision) {
      // 4) compare: "000000009" > "000000010" = false (but "9" > "10" = true)
      if (chunks[0][precision] > chunks[1][precision]) {
        return 1;
      }

      if (chunks[0][precision] === chunks[1][precision]) {
        if (precision === lastPrecision) {
          // all version chunks are same
          return 0;
        }

        precision -= 1;
      } else if (chunks[0][precision] < chunks[1][precision]) {
        return -1;
      }
    }

    return undefined;
  }

  static map<T, U>(arr: T[], iterator: (value: T) => U): U[] {
    const result = [];
    let i;
    if (typeof Array.prototype.map === 'function') {
      return Array.prototype.map.call(arr, iterator) as U[];
    }
    for (i = 0; i < arr.length; i += 1) {
      result.push(iterator(arr[i]));
    }
    return result;
  }

  static find<T>(arr: T[], predicate: (value: T, index: number) => unknown): T | undefined {
    let i;
    let l;
    if (typeof Array.prototype.find === 'function') {
      return Array.prototype.find.call(arr, predicate) as T | undefined;
    }
    for (i = 0, l = arr.length; i < l; i += 1) {
      const value = arr[i];
      if (predicate(value, i)) {
        return value;
      }
    }
    return undefined;
  }

  static assign<T extends object, U extends object>(obj: T, source: U): T & U;
  static assign(obj: object, ...assigners: object[]): object;
  static assign(obj: Record<string, unknown>, ...assigners: Record<string, unknown>[]) {
    const result = obj;
    let i;
    let l;
    if (typeof Object.assign === 'function') {
      return Object.assign(obj, ...assigners);
    }
    for (i = 0, l = assigners.length; i < l; i += 1) {
      const assigner = assigners[i];
      if (typeof assigner === 'object' && assigner !== null) {
        const keys = Object.keys(assigner);
        keys.forEach((key) => {
          result[key] = assigner[key];
        });
      }
    }
    return obj;
  }

  static getBrowserAlias<Name extends keyof typeof BROWSER_ALIASES_MAP>(browserName: Name): typeof BROWSER_ALIASES_MAP[Name] {
    return BROWSER_ALIASES_MAP[browserName];
  }

  static getBrowserTypeByAlias<Alias extends keyof typeof BROWSER_MAP>(browserAlias: Alias): typeof BROWSER_MAP[Alias] {
    return BROWSER_MAP[browserAlias] || '';
  }
}
