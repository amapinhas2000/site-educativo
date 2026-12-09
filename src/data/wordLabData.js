/**
 * Banco de Dados e 12 Missões Práticas do "Mini Word 64" (Oficina de Formatação de Texto)
 */

export const WORD_MANUAL_TIPS = [
  {
    id: 'style',
    emoji: '🅱️',
    title: 'Negrito (N), Itálico (I) e Sublinhado (S)',
    text: 'N deixa a letra forte (Ctrl+B), I inclina a letra (Ctrl+I) e S coloca um traço embaixo (Ctrl+U).',
  },
  {
    id: 'size-color',
    emoji: '🎨',
    title: 'Tamanho e Cor da Letra',
    text: 'Use fonte Grande nos títulos para chamar atenção e escolha cores legíveis para destacar informações.',
  },
  {
    id: 'align',
    emoji: '📐',
    title: 'Alinhamento (Esq • Centro • Dir)',
    text: 'Títulos e capas ficam ótimos Centralizados; textos normais ficam à Esquerda; datas e assinaturas podem ir à Direita.',
  },
  {
    id: 'list',
    emoji: '📋',
    title: 'Lista com Marcadores (•) e Salvar',
    text: 'Use bolinhas (•) para organizar ingredientes ou itens e sempre clique em 💾 Salvar ao terminar!',
  },
];

export const TEXT_COLORS = [
  { id: 'black', label: 'Preto', hex: '#0F172A' },
  { id: 'blue', label: 'Azul', hex: '#1D4ED8' },
  { id: 'red', label: 'Vermelho', hex: '#DC2626' },
  { id: 'green', label: 'Verde', hex: '#15803D' },
  { id: 'purple', label: 'Roxo', hex: '#7C3AED' },
];

export const TEXT_SIZES = [
  { id: 'sm', label: 'Pequeno', className: 'text-xs sm:text-sm', px: 16 },
  { id: 'md', label: 'Normal', className: 'text-sm sm:text-base', px: 22 },
  { id: 'lg', label: 'Grande', className: 'text-xl sm:text-2xl', px: 32 },
];

export const WORD_LEVELS = [
  {
    id: 'word-1',
    number: 1,
    title: 'Nível 1 — Primeiros Estilos',
    shortTitle: 'Primeiros Estilos',
    subtitle: 'Aprenda tamanho, centralizar, negrito, cor da letra e sublinhado!',
    badge: '4 MISSÕES',
    color: 'from-[#2563EB] to-[#0038A8]',
    xpBase: 110,
  },
  {
    id: 'word-2',
    number: 2,
    title: 'Nível 2 — Documentos da Escola',
    shortTitle: 'Docs da Escola',
    subtitle: 'Capa de Trabalho, Convite de Aniversário, Lista com Marcadores e Receita!',
    badge: '4 MISSÕES',
    color: 'from-[#00C968] to-[#008C45]',
    xpBase: 145,
  },
  {
    id: 'word-3',
    number: 3,
    title: 'Nível 3 — Editor Profissional',
    shortTitle: 'Editor Pro',
    subtitle: 'Combos completos de formatação, listas, salvar documento e digitar sua assinatura!',
    badge: '4 MISSÕES',
    color: 'from-[#7C3AED] to-[#4C1D95]',
    xpBase: 185,
  },
];

function makeBlock(id, label, text, overrides = {}) {
  return {
    id,
    label,
    text,
    bold: false,
    italic: false,
    underline: false,
    size: 'md',
    color: 'black',
    align: 'left',
    isList: false,
    editable: false,
    ...overrides,
  };
}

export const WORD_MISSIONS = {
  // =========================================================
  // NÍVEL 1 — PRIMEIROS ESTILOS (4 missões)
  // =========================================================
  'word-1': [
    {
      id: 'wl1-1',
      title: 'Título Grande e Centralizado',
      story: 'Deixe o título da redação bem bonito: tamanho Grande e alinhado no Centro!',
      docName: 'minha_redacao.docx',
      blocks: [
        makeBlock('title', 'Título', 'A Aventura no Laboratório de Informática'),
        makeBlock('body', 'Corpo do Texto', 'Hoje aprendemos como formatar documentos como um profissional.'),
      ],
      checks: [
        { id: 'c1', label: 'Título em tamanho Grande', test: (b) => b.title?.size === 'lg' },
        { id: 'c2', label: 'Título Centralizado', test: (b) => b.title?.align === 'center' },
      ],
    },
    {
      id: 'wl1-2',
      title: 'Aviso Importante em Negrito',
      story: 'Destaque o aviso da prova deixando o bloco "Aviso" em Negrito (N)!',
      docName: 'aviso_turma.docx',
      blocks: [
        makeBlock('title', 'Título', 'Recado da Escola', { size: 'lg', align: 'center' }),
        makeBlock('warn', 'Aviso', 'ATENÇÃO: Trazer o caderno de Informática na sexta-feira!'),
      ],
      checks: [
        { id: 'c1', label: 'Bloco "Aviso" em Negrito (N)', test: (b) => Boolean(b.warn?.bold) },
      ],
    },
    {
      id: 'wl1-3',
      title: 'Título Colorido!',
      story: 'Mude a cor do Título para Azul ou Roxo e coloque em Negrito!',
      docName: 'cartaz_azul.docx',
      blocks: [
        makeBlock('title', 'Título', 'Feira de Tecnologia Saber64', { size: 'lg', align: 'center' }),
        makeBlock('body', 'Descrição', 'Venha conhecer os computadores e jogos da turma!'),
      ],
      checks: [
        {
          id: 'c1',
          label: 'Título na cor Azul ou Roxo',
          test: (b) => b.title?.color === 'blue' || b.title?.color === 'purple',
        },
        { id: 'c2', label: 'Título em Negrito (N)', test: (b) => Boolean(b.title?.bold) },
      ],
    },
    {
      id: 'wl1-4',
      title: 'Sublinhar e Alinhar a Data',
      story: 'Selecione a Data, aplique Sublinhado (S) e alinhe à Direita!',
      docName: 'carta_escola.docx',
      blocks: [
        makeBlock('title', 'Título', 'Carta aos Pais', { size: 'lg', align: 'center', bold: true }),
        makeBlock('body', 'Mensagem', 'Convidamos todos para a apresentação dos projetos digitais.'),
        makeBlock('date', 'Data', 'Sexta-feira, 15 de Maio'),
      ],
      checks: [
        { id: 'c1', label: 'Data Sublinhada (S)', test: (b) => Boolean(b.date?.underline) },
        { id: 'c2', label: 'Data alinhada à Direita', test: (b) => b.date?.align === 'right' },
      ],
    },
  ],

  // =========================================================
  // NÍVEL 2 — DOCUMENTOS DA ESCOLA (4 missões)
  // =========================================================
  'word-2': [
    {
      id: 'wl2-1',
      title: 'Capa de Trabalho Escolar',
      story: 'Formate a capa: Título Grande, Negrito e Centralizado; Subtítulo em Itálico e Centralizado!',
      docName: 'capa_trabalho.docx',
      blocks: [
        makeBlock('title', 'Título da Capa', 'OS COMPONENTES DO COMPUTADOR'),
        makeBlock('sub', 'Subtítulo', 'Trabalho de Informática Básica — Turma 64'),
        makeBlock('footer', 'Rodapé', 'Escola Saber64 • 2026', { align: 'center', size: 'sm' }),
      ],
      checks: [
        { id: 'c1', label: 'Título Grande + Negrito + Centralizado', test: (b) => b.title?.size === 'lg' && b.title?.bold && b.title?.align === 'center' },
        { id: 'c2', label: 'Subtítulo em Itálico (I)', test: (b) => Boolean(b.sub?.italic) },
        { id: 'c3', label: 'Subtítulo Centralizado', test: (b) => b.sub?.align === 'center' },
      ],
    },
    {
      id: 'wl2-2',
      title: 'Convite de Aniversário',
      story: 'Deixe o Título Grande, Centralizado e Vermelho ou Roxo, e destaque o Local em Negrito!',
      docName: 'convite_festa.docx',
      blocks: [
        makeBlock('title', 'Título do Convite', '🎉 VOCÊ ESTÁ CONVIDADO!'),
        makeBlock('body', 'Mensagem', 'Venha comemorar meu aniversário com bolo e videogame!'),
        makeBlock('place', 'Local e Hora', 'Sábado às 15h — Salão de Festas'),
      ],
      checks: [
        { id: 'c1', label: 'Título Grande e Centralizado', test: (b) => b.title?.size === 'lg' && b.title?.align === 'center' },
        { id: 'c2', label: 'Título Vermelho ou Roxo', test: (b) => b.title?.color === 'red' || b.title?.color === 'purple' },
        { id: 'c3', label: 'Local e Hora em Negrito (N)', test: (b) => Boolean(b.place?.bold) },
      ],
    },
    {
      id: 'wl2-3',
      title: 'Lista de Compras com Marcadores',
      story: 'Ative a Lista com bolinhas (•) nos Itens e deixe o Título em Verde e Negrito!',
      docName: 'lista_compras.docx',
      blocks: [
        makeBlock('title', 'Título', 'Lista de Compras do Mercado', { size: 'lg' }),
        makeBlock('items', 'Itens', 'Maçã\nBanana\nLeite\nPão Integral'),
      ],
      checks: [
        { id: 'c1', label: 'Título Verde e Negrito', test: (b) => b.title?.color === 'green' && b.title?.bold },
        { id: 'c2', label: 'Itens em Lista com Marcadores (•)', test: (b) => Boolean(b.items?.isList) },
      ],
    },
    {
      id: 'wl2-4',
      title: 'Receita de Bolo Organizada',
      story: 'Centralize e deixe o Título Grande, transforme os Ingredientes em Lista (•) e deixe a Dica em Itálico!',
      docName: 'receita_bolo.docx',
      blocks: [
        makeBlock('title', 'Título da Receita', 'Bolo de Chocolate Rápido'),
        makeBlock('ing', 'Ingredientes', '2 xícaras de farinha\n3 ovos\n1 xícara de chocolate\n1 xícara de leite'),
        makeBlock('tip', 'Dica do Chef', 'Peça ajuda de um adulto para usar o forno!'),
      ],
      checks: [
        { id: 'c1', label: 'Título Grande e Centralizado', test: (b) => b.title?.size === 'lg' && b.title?.align === 'center' },
        { id: 'c2', label: 'Ingredientes como Lista (•)', test: (b) => Boolean(b.ing?.isList) },
        { id: 'c3', label: 'Dica do Chef em Itálico (I)', test: (b) => Boolean(b.tip?.italic) },
      ],
    },
  ],

  // =========================================================
  // NÍVEL 3 — EDITOR PROFISSIONAL (4 missões)
  // =========================================================
  'word-3': [
    {
      id: 'wl3-1',
      title: 'Jornal da Turma Completo',
      story: 'Formate o Título (Grande, Negrito, Centralizado, Azul), o Subtítulo em Itálico e clique em 💾 Salvar!',
      docName: 'jornal_escola.docx',
      blocks: [
        makeBlock('title', 'Manchete', 'TURMA LANÇA SITE DE INFORMÁTICA!'),
        makeBlock('sub', 'Subtítulo', 'Alunos aprendem hardware, digitação e formatação de textos.'),
        makeBlock('body', 'Matéria', 'O projeto Saber64 trouxe desafios práticos super divertidos para a sala.'),
      ],
      checks: [
        { id: 'c1', label: 'Manchete Grande + Negrito + Centralizada + Azul', test: (b) => b.title?.size === 'lg' && b.title?.bold && b.title?.align === 'center' && b.title?.color === 'blue' },
        { id: 'c2', label: 'Subtítulo em Itálico (I)', test: (b) => Boolean(b.sub?.italic) },
        { id: 'c3', label: 'Clicou em 💾 Salvar Documento', test: (_b, meta) => Boolean(meta.saved) },
      ],
    },
    {
      id: 'wl3-2',
      title: 'Regras do Laboratório',
      story: 'Título Grande + Centralizado + Vermelho, Regras em Lista com bolinhas (•) e clique em 💾 Salvar!',
      docName: 'regras_lab.docx',
      blocks: [
        makeBlock('title', 'Título', 'REGRAS DO LABORATÓRIO DE PC'),
        makeBlock('rules', 'Regras', 'Não comer perto do teclado\nGuardar a cadeira ao sair\nNunca compartilhar senhas\nCuidar bem do mouse e monitor'),
      ],
      checks: [
        { id: 'c1', label: 'Título Grande + Centralizado + Vermelho', test: (b) => b.title?.size === 'lg' && b.title?.align === 'center' && b.title?.color === 'red' },
        { id: 'c2', label: 'Regras em Lista com Marcadores (•)', test: (b) => Boolean(b.rules?.isList) },
        { id: 'c3', label: 'Clicou em 💾 Salvar Documento', test: (_b, meta) => Boolean(meta.saved) },
      ],
    },
    {
      id: 'wl3-3',
      title: 'Relatório com Assinatura',
      story: 'Formate o Título, digite SEU NOME na Assinatura, alinhe a Assinatura à Direita e salve!',
      docName: 'relatorio_aluno.docx',
      blocks: [
        makeBlock('title', 'Título', 'Relatório de Aula Prática'),
        makeBlock('body', 'Resumo', 'Hoje pratiquei edição de textos e formatação no Mini Word 64.'),
        makeBlock('sign', 'Assinatura (Digite seu nome)', '', { editable: true, placeholder: 'Digite seu nome aqui...' }),
      ],
      checks: [
        { id: 'c1', label: 'Título Grande e Negrito', test: (b) => b.title?.size === 'lg' && b.title?.bold },
        { id: 'c2', label: 'Digitou seu nome na Assinatura', test: (b) => (b.sign?.text || '').trim().length >= 2 },
        { id: 'c3', label: 'Assinatura alinhada à Direita', test: (b) => b.sign?.align === 'right' },
        { id: 'c4', label: 'Clicou em 💾 Salvar Documento', test: (_b, meta) => Boolean(meta.saved) },
      ],
    },
    {
      id: 'wl3-4',
      title: 'Diploma Oficial do Editor 64!',
      story: 'Desafio final! Formate o Título (Grande, Centralizado, Roxo, Negrito), a Lista de Habilidades (•), digite seu nome em Negrito na Assinatura e Salve!',
      docName: 'diploma_editor64.docx',
      blocks: [
        makeBlock('title', 'Título do Diploma', '🏆 DIPLOMA DE EDITOR 64'),
        makeBlock('skills', 'Habilidades Conquistadas', 'Negrito, Itálico e Sublinhado\nCores e Tamanhos de Fonte\nAlinhamento e Listas com Marcadores'),
        makeBlock('sign', 'Nome do Aluno (Digite aqui)', '', { editable: true, placeholder: 'Digite seu nome completo...' }),
      ],
      checks: [
        { id: 'c1', label: 'Título Grande + Centralizado + Roxo + Negrito', test: (b) => b.title?.size === 'lg' && b.title?.align === 'center' && b.title?.color === 'purple' && b.title?.bold },
        { id: 'c2', label: 'Habilidades em Lista (•)', test: (b) => Boolean(b.skills?.isList) },
        { id: 'c3', label: 'Seu nome digitado e em Negrito (N)', test: (b) => (b.sign?.text || '').trim().length >= 2 && b.sign?.bold },
        { id: 'c4', label: 'Clicou em 💾 Salvar Documento', test: (_b, meta) => Boolean(meta.saved) },
      ],
    },
  ],
};

export function createFreeSheetBlocks(playerName = '') {
  return [
    makeBlock('title', 'Título', 'Meu Documento no Mini Word 64', {
      size: 'lg',
      bold: true,
      align: 'center',
      color: 'blue',
      editable: true,
    }),
    makeBlock(
      'body',
      'Texto Principal',
      'Escreva sua história, trabalho escolar ou lista aqui! Clique nos botões lá em cima para mudar cor, tamanho, alinhamento e marcadores.',
      { editable: true }
    ),
    makeBlock(
      'sign',
      'Assinatura',
      playerName ? `Feito por: ${playerName}` : 'Feito por: Aluno 64',
      { align: 'right', italic: true, editable: true }
    ),
  ];
}
