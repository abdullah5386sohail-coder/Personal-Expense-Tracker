// Vercel entry point. Vercel looks for a file with this name that imports
// express and default-exports the app; it runs as a single function.
import express from 'express';
import { loadConfig } from './config.js';
import { configureApp } from './configure-app.js';

const app = configureApp(express(), loadConfig());

export default app;
