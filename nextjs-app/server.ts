import { parse } from "node:url";
import * as fs from "node:fs";
import * as path from "node:path";
import * as https from "node:https";
import * as http from "node:http";
import next from "next";

const HTTP_PORT = process.env.HTTP_PORT || 8000;
const HTTPS_PORT = process.env.HTTPS_PORT || 8443;

const httpsServerOptions = {
  cert: fs.readFileSync(path.join(__dirname, "certs", "server.crt")),
  key: fs.readFileSync(path.join(__dirname, "certs", "server.key")),
};

const dev = process.env.NODE_ENV !== "production";
const app = next({ dev, port: Number(HTTPS_PORT) });
const handle = app.getRequestHandler();

app.prepare().then(() => {
  https
    .createServer(httpsServerOptions, (req, res) => {
      const parsedUrl = parse(req.url!, true);
      handle(req, res, parsedUrl);
    })
    .listen(HTTPS_PORT);

  http
    .createServer((req, res) => {
      const parsedUrl = parse(req.url!, true);
      if (parsedUrl.protocol !== "https:") {
        const host =
          req.headers["host"]?.replace(/:\d+$/, `:${HTTPS_PORT}`) ||
          `localhost:${HTTPS_PORT}`;
        const redirectUrl = `https://${host}${req.url}`;
        res.writeHead(301, { Location: redirectUrl });
        res.end();
      } else {
        handle(req, res, parsedUrl);
      }
    })
    .listen(HTTP_PORT);

  console.log(
    `> Secure Server listening at https://localhost:${HTTPS_PORT} as ${
      dev ? "development" : process.env.NODE_ENV
    }`
  );
});
