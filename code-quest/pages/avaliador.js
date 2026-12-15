import vm from "node:vm";
import { isDeepStrictEqual } from "node:util";

// Simula o objeto res do Express
function criarRes() {
  const r = { _status: 200, _body: undefined, _enviado: false, _erro: null };
  r.status = (c) => { r._status = c; return r; };
  r.json = (b) => {
    if (r._enviado) r._erro = "Resposta enviada duas vezes (faltou um return?)";
    r._body = b; r._enviado = true; return r;
  };
  r.send = r.json;
  return r;
}

export function avaliar(codigo, desafio) {
  const resultados = [];

  for (const teste of desafio.testes) {
    const req = { params: {}, query: {}, body: {}, headers: {}, ...teste.req };
    const res = criarRes();
    const contexto = vm.createContext({
      ...structuredClone(desafio.contexto || {}),
      req, res, console: { log: () => {} }
    });

    try {
      vm.runInContext(`${codigo}\nhandler(req, res);`, contexto, { timeout: 1000 });

      let motivo = null;
      if (res._erro) motivo = res._erro;
      else if (!res._enviado) motivo = "Nenhuma resposta enviada. Use res.json().";
      else if (res._status !== teste.esperado.status)
        motivo = `Status esperado ${teste.esperado.status}, recebido ${res._status}`;
      else if (!isDeepStrictEqual(res._body, teste.esperado.body))
        motivo = "Corpo da resposta diferente do esperado";

      resultados.push({
        teste: teste.descricao,
        passou: !motivo,
        motivo,
        recebido: { status: res._status, body: res._body }
      });
    } catch (e) {
      resultados.push({
        teste: teste.descricao,
        passou: false,
        motivo: e.code === "ERR_SCRIPT_EXECUTION_TIMEOUT"
          ? "Tempo esgotado (loop infinito?)"
          : `Erro no código: ${e.message}`
      });
    }
  }

  return { aprovado: resultados.every((r) => r.passou), resultados };
}
