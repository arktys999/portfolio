// Before any test runs: build the site from the test content and serve it.
import { buildSite, MAIN_PORT, serve } from './site';

export default async function globalSetup() {
  const build = buildSite('main');
  if (!build.ok) throw new Error(`The test site failed to build:\n${build.output}`);
  const server = await serve(build.outDir, MAIN_PORT);
  return server.close; // Playwright calls this when the tests finish
}
