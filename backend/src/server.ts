import "dotenv/config";
import { createApp } from "./app";

const PORT = Number(process.env.PORT) || 4000;
const app = createApp();

app.listen(PORT, "0.0.0.0", () => {
  console.log(`Boutique ERP API listening on http://0.0.0.0:${PORT}`);
});

export default app;
