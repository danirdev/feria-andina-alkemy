import { app } from "./app.js";

const puerto = Number(process.env.PORT ?? 3001);

app.listen(puerto, () => {
  process.stdout.write(`API Feria Andina escuchando en puerto ${puerto}\n`);
});
