// Vercel entry point. Vercel's Express preset looks for src/app.ts, which must
// import express and default-export the app; it runs as a single function.
import express from 'express';
import { loadConfig } from './config/env.js';
import { createApp } from './create-app.js';

const app = createApp(express(), loadConfig());

export default app;
