import { createApp } from "./app";
import { env } from "./lib/env";

const app = createApp();

app.listen(env.PORT, () => {
  console.log(`ShopWave API listening on http://localhost:${env.PORT}`);
});
