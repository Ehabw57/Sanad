import { env } from "./config/env.js";
import { connectDb } from "./config/db.js";
import app from "./app.js";

await connectDb();
app.listen(env.port, () => console.log(`server runs on ${env.node_env == 'dev' ? 'https://localhost:' : 'https://localhost:'}${env.port}`));
