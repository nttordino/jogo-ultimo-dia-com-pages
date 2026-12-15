export const desafios = [
  {
    id: 1,
    titulo: "Olá, servidor!",
    conceito: "Respostas HTTP",
    xp: 50,
    enunciado: "Responda com status 200 e o JSON { mensagem: 'Olá, mundo!' }.",
    codigoInicial: "function handler(req, res) {\n  // seu código aqui\n}",
    dicas: [
      "Use res.status(codigo) para definir o status.",
      "Encadeie: res.status(200).json({ ... })"
    ],
    testes: [
      {
        descricao: "Retorna 200 com a mensagem",
        req: {},
        esperado: { status: 200, body: { mensagem: "Olá, mundo!" } }
      }
    ]
  },
  {
    id: 2,
    titulo: "Parâmetros de rota",
    conceito: "req.params",
    xp: 75,
    enunciado: "Na rota /usuarios/:nome, responda { saudacao: 'Olá, <nome>!' }.",
    codigoInicial: "function handler(req, res) {\n  \n}",
    dicas: [
      "Os parâmetros ficam em req.params.",
      "Use template string: `Olá, ${req.params.nome}!`"
    ],
    testes: [
      { descricao: "Nome Ana", req: { params: { nome: "Ana" } },
        esperado: { status: 200, body: { saudacao: "Olá, Ana!" } } },
      { descricao: "Nome Bruno", req: { params: { nome: "Bruno" } },
        esperado: { status: 200, body: { saudacao: "Olá, Bruno!" } } }
    ]
  },
  {
    id: 3,
    titulo: "Validando o corpo",
    conceito: "req.body e status 400",
    xp: 100,
    enunciado:
      "Num POST de cadastro, se req.body.email não existir, responda 400 com { erro: 'Email obrigatório' }. " +
      "Caso contrário, responda 201 com { criado: true, email }.",
    codigoInicial: "function handler(req, res) {\n  \n}",
    dicas: [
      "Verifique com if (!req.body.email).",
      "Use return para não enviar duas respostas.",
      "201 significa 'Created'."
    ],
    testes: [
      { descricao: "Sem email", req: { body: {} },
        esperado: { status: 400, body: { erro: "Email obrigatório" } } },
      { descricao: "Com email", req: { body: { email: "a@b.com" } },
        esperado: { status: 201, body: { criado: true, email: "a@b.com" } } }
    ]
  },
  {
    id: 4,
    titulo: "Filtrando com query",
    conceito: "req.query e arrays",
    xp: 125,
    enunciado:
      "Existe um array global produtos = [{nome, preco}]. Retorne 200 com os produtos " +
      "cujo preco <= req.query.max. Sem 'max', retorne todos.",
    codigoInicial: "function handler(req, res) {\n  // produtos já existe\n}",
    contexto: {
      produtos: [
        { nome: "Teclado", preco: 150 },
        { nome: "Mouse", preco: 80 },
        { nome: "Monitor", preco: 900 }
      ]
    },
    dicas: [
      "A query chega como texto: use Number(req.query.max).",
      "produtos.filter(p => p.preco <= max)"
    ],
    testes: [
      { descricao: "max=100", req: { query: { max: "100" } },
        esperado: { status: 200, body: [{ nome: "Mouse", preco: 80 }] } },
      { descricao: "sem max", req: { query: {} },
        esperado: { status: 200, body: [
          { nome: "Teclado", preco: 150 }, { nome: "Mouse", preco: 80 }, { nome: "Monitor", preco: 900 }
        ] } }
    ]
  },
  {
    id: 5,
    titulo: "Rota protegida",
    conceito: "Autenticação por header",
    xp: 150,
    enunciado:
      "Se req.headers.authorization for diferente de 'Bearer segredo123', responda 401 " +
      "com { erro: 'Não autorizado' }. Se for igual, responda 200 com { dados: 'confidencial' }.",
    codigoInicial: "function handler(req, res) {\n  \n}",
    dicas: [
      "Os headers ficam em req.headers.",
      "401 = Unauthorized."
    ],
    testes: [
      { descricao: "Sem token", req: { headers: {} },
        esperado: { status: 401, body: { erro: "Não autorizado" } } },
      { descricao: "Token errado", req: { headers: { authorization: "Bearer x" } },
        esperado: { status: 401, body: { erro: "Não autorizado" } } },
      { descricao: "Token certo", req: { headers: { authorization: "Bearer segredo123" } },
        esperado: { status: 200, body: { dados: "confidencial" } } }
    ]
  }
];

// Versão pública: esconde as respostas esperadas
export const desafioPublico = (d) => ({
  id: d.id, titulo: d.titulo, conceito: d.conceito, xp: d.xp,
  enunciado: d.enunciado, codigoInicial: d.codigoInicial,
  totalDicas: d.dicas.length,
  testes: d.testes.map((t) => ({ descricao: t.descricao, req: t.req }))
});
