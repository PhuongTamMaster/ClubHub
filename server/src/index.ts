import { app } from './app.js';

const port = Number(process.env.PORT ?? 3000);

app.listen(port, () => {
  console.log(`ClubHub server listening on http://localhost:${port}`);
});
