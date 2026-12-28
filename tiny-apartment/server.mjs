import { createServer } from "node:http";
import { readFile } from "node:fs/promises";

// Only the built game is served. Keep the project and the reference photos private.
const file = new URL("./Pocket Flat.html", import.meta.url);
const server = createServer(async (request, response) => {
  if (request.url !== "/") {
    response.writeHead(404).end();
    return;
  }
  try {
    const page = await readFile(file);
    response.writeHead(200, { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" });
    response.end(page);
  } catch {
    response.writeHead(503).end("Run npm run build to create the game.");
  }
});
server.listen(Number(process.env.PORT ?? 4186), "127.0.0.1", () => {
  console.log("Pocket Flat is running at http://127.0.0.1:" + server.address().port + "/");
});
