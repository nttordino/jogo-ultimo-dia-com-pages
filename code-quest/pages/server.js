import express from "express";
import { desafios, desafioPublico } from "./desafios.js";
import { avaliar } from "./avaliador.js";
import { jogadores, criarJogador, registrarProgresso, concluir } from "./jogo.js";

const app = express();
app.use(express.json({ limit: "20kb" }));

// Middlewares auxiliares
const buscarJogador = (req, res, next) => {
  const j = jogadores.get(req.params.jogadorId);
  if (!j) return res.status(404).json({ erro: "Jogador não encontrado" });
  req.jogador = j; next();
};
const buscarDesafio = (req, res, next) => {
  const d = desafios.find((x) => x.id === Number(req.params.desafioId));
  if (!d) return res.status(404).json({ erro: "Desafio não encontrado" });
  req.desafio = d; next();
};
const desbloqueado = (req, res, next) => {
  const anterior = req.desafio.id - 1;
  if (anterior > 0 && !req.jogador.concluidos.includes(anterior))
    return res.status(403).json({ erro: `Conclua o desafio ${anterior} primeiro 🔒` });
  next();
};

// Jogadores
app.post("/jogadores", (req, res) => {
  const { nome } = req.body;
  if (!nome) return res.status(400).json({ erro: "Informe um nome" });
  res.status(201).json(criarJogador(nome));
});

app.get("/jogadores/:jogadorId", buscarJogador, (req, res) => res.json(req.jogador));

// Mapa de fases do jogador
app.get("/jogadores/:jogadorId/desafios", buscarJogador, (req, res) => {
  const j = req.jogador;
  res.json(desafios.map((d) => ({
    id: d.id, titulo: d.titulo, conceito: d.conceito, xp: d.xp,
    status: j.concluidos.includes(d.id) ? "concluido"
      : d.id === 1 || j.concluidos.includes(d.id - 1) ? "disponivel" : "bloqueado"
  })));
});

// Detalhe da fase
app.get("/jogadores/:jogadorId/desafios/:desafioId",
  buscarJogador, buscarDesafio, desbloqueado,
  (req, res) => res.json(desafioPublico(req.desafio)));

// Pedir dica (custa XP)
app.post("/jogadores/:jogadorId/desafios/:desafioId/dica",
  buscarJogador, buscarDesafio, desbloqueado, (req, res) => {
    const p = registrarProgresso(req.jogador, req.desafio.id);
    if (p.dicasUsadas >= req.desafio.dicas.length)
      return res.json({ dica: null, mensagem: "Não há mais dicas. Você consegue! 💪" });
    const dica = req.desafio.dicas[p.dicasUsadas++];
    res.json({ dica, dicasUsadas: p.dicasUsadas, aviso: "Cada dica reduz o XP em 20%" });
  });

// Enviar solução
app.post("/jogadores/:jogadorId/desafios/:desafioId/submeter",
  buscarJogador, buscarDesafio, desbloqueado, (req, res) => {
    const { codigo } = req.body;
    if (typeof codigo !== "string" || !codigo.includes("function handler"))
      return res.status(400).json({ erro: "Envie { codigo } contendo function handler(req, res)" });

    const j = req.jogador, d = req.desafio;
    const p = registrarProgresso(j, d.id);
    p.tentativas++;

    const resultado = avaliar(codigo, d);

    if (!resultado.aprovado)
      return res.json({ ...resultado, tentativas: p.tentativas,
        mensagem: "Quase lá! Veja os testes que falharam." });

    if (j.concluidos.includes(d.id))
      return res.json({ ...resultado, mensagem: "Desafio já concluído antes. Boa revisão!" });

    const recompensa = concluir(j, d, desafios.length);
    res.json({
      ...resultado, ...recompensa,
      xpTotal: j.xp, nivel: j.nivel,
      mensagem: recompensa.subiuDeNivel ? `🎉 Subiu para o nível ${j.nivel}!` : "✅ Desafio concluído!",
      proximo: desafios.find((x) => x.id === d.id + 1)?.titulo ?? "Você zerou o jogo! 🏆"
    });
  });

// Ranking
app.get("/ranking", (req, res) => {
  const top = [...jogadores.values()]
    .sort((a, b) => b.xp - a.xp)
    .slice(0, 10)
    .map((j, i) => ({ posicao: i + 1, nome: j.nome, xp: j.xp, nivel: j.nivel }));
  res.json(top);
});

app.listen(3000, () => console.log("🎮 Code Quest rodando em http://localhost:3000"));
