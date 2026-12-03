// Where the suite points to. Everything that depends on the environment lives here, so
// tests never contain URLs, ports or credentials.
//
//   PORT=4000 npm run test:final                      start BookNest on another port
//   BASE_URL=http://staging:3003 npm run test:final   test an already running server
//                                                     (Playwright then starts nothing)

export const PORT = Number(process.env.PORT ?? 3003);

export const BASE_URL = (process.env.BASE_URL ?? `http://localhost:${PORT}`).replace(/\/+$/, '');

// Only start the bundled app when we are not pointed at an external server.
export const START_LOCAL_SERVER = !process.env.BASE_URL;

export const IS_CI = !!process.env.CI;
