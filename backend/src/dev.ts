// Local development server. Not used on Vercel.
import app from './index.js';

const port = Number(process.env.PORT) || 4000;
app.listen(port, (error) => {
  if (error) throw error;
  console.log(`API listening on http://localhost:${port}`);
});
