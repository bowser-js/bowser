import { writeFileSync } from 'node:fs';

// Preserve links from the old JSDoc site, including Bowser.html#.getParser.
for (const [page, target] of Object.entries({
  Bowser: 'Bowser',
  Parser: 'Parser',
  global: 'Utils',
})) {
  writeFileSync(new URL(`../docs/${page}.html`, import.meta.url), `<!doctype html>
<html lang="en">
<meta charset="utf-8">
<title>Bowser API</title>
<a href="classes/${target}.html">Go to ${target}</a>
<script>
  const member = location.hash.slice(1).replace(/^\\./, '');
  if (['ClientHints', 'ParsedResult'].includes(member)) {
    location.replace('interfaces/' + member + '.html');
  } else {
    const anchor = member === 'Parser' ? 'constructor' : member.toLowerCase();
    location.replace('classes/${target}.html' + (anchor ? '#' + anchor : ''));
  }
</script>
</html>
`);
}
