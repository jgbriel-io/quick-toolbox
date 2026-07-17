import express from "express";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import routes from "./src/web/routes.mjs";
import { buildPages } from "./scripts/build-pages.mjs";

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

app.use(express.static("public"));

// endpoint público sem auth — limita abuso por IP. Escopado só aos endpoints
// de processamento (routes), não à navegação/assets estáticos acima
app.use(rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 100,
  standardHeaders: true,
  legacyHeaders: false,
}));

app.use(routes);

// handler global — evita vazar stack trace (ex: erro de limite do multer)
app.use((err, req, res, next) => {
  res.status(err.status ?? 400).json({ error: err.message ?? "Server error" });
});

const PORT = process.env.PORT || 3001;

// regenera public/tools/ a partir dos partials + catálogo antes de aceitar tráfego —
// garante que a página gerada nunca fica desatualizada em relação ao source
await buildPages();
app.listen(PORT, () => console.log(`QuickToolbox rodando em http://localhost:${PORT}`));
