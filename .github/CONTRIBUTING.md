# Contributing

We're always open to pull requests or code reviews. Everyone can become a permanent contributor. Just ping @lancedikson in the issues or on Twitter ❤️

## Branches

The project runs Git-flow, where the `master` branch is for development and `production` is for production.

In a nutshell, if you are proposing a new feature that adds totally new functionality to `bowser`, it's better to branch from `master` and make a PR pointing back to `master` as well.

If it's a small hot-fix, an improvement to the docs, or added support for a new browser/OS/platform/etc, then it's better to branch from `production` and make a PR pointing back to `production`.

Following these simple rules will really help maintain the repo! Thanks ❤️

## Adding Browser Support and Tests

See the list in `test/acceptance/useragentstrings.yml` with example user agents and their expected `bowser` object.

Whenever you add support for new browsers or notice a bug / mismatch, please update the list and check if all tests are still passing. Also, make sure to keep the list of browser aliases up-to-date in `src/constants.ts`.

For creating aliases, keep the following guidelines in mind:
 - use only lowercase letters for names
 - replace special characters such as space and dashes by underscore
 - whenever possible drop the word `browser` from the original browser name
 - always check for possible duplicates
 - aliases are supposed to also be a shorter version of the original name

Examples:
`Opera Coast` --> `opera_coast`
`UC Browser`  --> `uc`
`SeaMonkey`   --> `seamonkey`

## Testing

Edit the TypeScript files in `src/`. The build generates the JavaScript modules and declarations alongside them. Keep the `.js` extension on relative imports and run the build before testing.

``` sh
$ pnpm install --frozen-lockfile
$ pnpm lint:check
$ pnpm build
$ pnpm test
$ pnpm test:types
```

## API documentation

Run `pnpm generate-docs` to generate the API reference from TypeScript and the README.
GitHub Pages serves `docs/` from `master`. Commit regenerated pages with API changes.
Update `build/docs.ts` when adding public exports. After building, run `pnpm test:docs` to check method coverage.
