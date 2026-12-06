# Development

Use Node.js 22.12 or newer and npm. Node 24 was used for the complete workflow. Vite builds the TypeScript application. Node's native type stripping runs the analysis and simulation checks. No application environment variables or credentials are required.

```sh
npm ci
npm run dev
npm test
npm run evaluate
npm run build
npm run preview
```

Open the local URL printed by Vite. Work through hash routes such as `#/overview` and `#/datasets`. Model fitting occurs inside the repeatable evaluation command or the architecture view. The benchmark writes its measured results to stdout and has no generated model artifact to check in.

The production output is `dist/` with bundled fonts, image assets, JavaScript, CSS and third-party licenses. An authorized static-host release should serve the built directory and its assets from the configured base. Hash navigation avoids server-side route rewrites. Preview the exact build locally before publishing. See [project context](PROJECT_CONTEXT.md) for the competition boundary.

For an unexpected empty view, inspect the browser console and verify that the hash and local asset paths match the server URL. If a Node check rejects TypeScript modules, confirm Node 24 is active. For a CSV rejection, download the built-in sample and match headers, units, UTC offsets and cadence. An empty diagnostic window can be correct for low light, missing coverage or a single short excursion. Clearing data or reloading releases the current in-memory report.
