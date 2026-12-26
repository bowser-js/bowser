import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import Bowser from '../../src/bowser.js';
import Parser from '../../src/parser.js';
import Utils from '../../src/utils.js';

// A successful documentation build can still omit methods without comments.
for (const [name, target] of Object.entries({ Bowser, Parser: Parser.prototype, Utils })) {
  const html = readFileSync(new URL(`../../docs/classes/${name}.html`, import.meta.url), 'utf8');
  for (const [member, descriptor] of Object.entries(Object.getOwnPropertyDescriptors(target))) {
    if (member === 'constructor') continue;
    if (typeof descriptor.value === 'function' || descriptor.get) {
      assert.ok(html.includes(`id="${member.toLowerCase()}"`), `Missing documentation for ${name}.${member}`);
    }
  }
}
