import express from "express";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import routes from "./src/web/routes.mjs";

const app = express();

// index.html é single-file (script/style inline, sem build) — CSP padrão do
// helmet bloquearia os dois, então libera 'unsafe-inline' pra script/style
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      ...helmet.contentSecurityPolicy.getDefaultDirectives(),
      "script-src": ["'self'", "'unsafe-inline'"],
      "style-src": ["'self'", "'unsafe-inline'"],
    },
  },
}));

// endpoint público sem auth — limita abuso por IP
app.use(rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 100,
  standardHeaders: true,
  legacyHeaders: false,
}));

app.use(express.static("public"));
app.use(routes);

// handler global — evita vazar stack trace (ex: erro de limite do multer)
app.use((err, req, res, next) => {
  res.status(err.status ?? 400).json({ error: err.message ?? "Server error" });
});

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => console.log(`image-tools rodando em http://localhost:${PORT}`));
