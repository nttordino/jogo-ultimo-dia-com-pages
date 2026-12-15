import { randomUUID } from "node:crypto";

export const jogadores = new Map();

export const nivelPorXp = (xp) => Math.floor(xp / 100) + 1;

const CONQUISTAS = [
  { id: "primeiro_passo", nome: "Primeiro Passo", cond: (j) => j.concluidos.length >= 1 },
  { id: "sem_ajuda", nome: "Lobo Solitário", cond: (j, u) => u.dicasUsadas === 0 },
  { id: "de_primeira", nome: "De Primeira!", cond: (j, u) => u.tentativas === 1 },
  { id: "mestre", nome: "Mestre do Back End", cond: (j, u, total) => j.concluidos.length === total }
];

export function criarJogador(nome) {
  const j = {
    id: randomUUID(), nome, xp: 0, nivel: 1,
    concluidos: [], conquistas: [],
    progresso: {} // { [desafioId]: { tentativas, dicasUsadas } }
  };
  jogadores.set(j.id, j);
  return j;
}

export function registrarProgresso(j, desafioId) {
  j.progresso[desafioId] ??= { tentativas: 0, dicasUsadas: 0 };
  return j.progresso[desafioId];
}

export function concluir(j, desafio, totalDesafios) {
  const p = j.progresso[desafio.id];
  // cada dica usada tira 20% do XP, com mínimo de 40%
  const xpGanho = Math.round(desafio.xp * Math.max(0.4, 1 - p.dicasUsadas * 0.2));
  const nivelAntes = j.nivel;

  j.xp += xpGanho;
  j.nivel = nivelPorXp(j.xp);
  j.concluidos.push(desafio.id);

  const novas = CONQUISTAS
    .filter((c) => !j.conquistas.includes(c.id) && c.cond(j, p, totalDesafios))
    .map((c) => { j.conquistas.push(c.id); return c.nome; });

  return { xpGanho, subiuDeNivel: j.nivel > nivelAntes, novasConquistas: novas };
}
