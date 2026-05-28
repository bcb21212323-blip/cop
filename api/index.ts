// Vercel will run this file as the serverless handler for /api/*.
// We import the bundled Express app from the built server bundle.
import app from "../dist/server.cjs";

export default app;

