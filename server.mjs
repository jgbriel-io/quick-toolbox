import express from "express";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import routes from "./src/web/routes.mjs";
import { buildPages } from "./scripts/build-pages.mjs";

const app = express();

// páginas geradas usam <script type="module"> inline por ferramenta (sem build) —
// CSP padrão do helmet bloquearia isso, então libera 'unsafe-inline' pra script/style.
// style-src/font-src também precisam do Google Fonts (design system compartilhado).
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      ...helmet.contentSecurityPolicy.getDefaultDirectives(),
      "script-src": ["'self'", "'unsafe-inline'"],
      "style-src": ["'self'", "'unsafe-inline'", "https://fonts.googleapis.com"],
      "font-src": ["'self'", "https://fonts.gstatic.com"],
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
