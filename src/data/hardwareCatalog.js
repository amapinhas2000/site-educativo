/**
 * Catálogo compartilhado de Hardware do Saber64
 * Usado em "Conhecendo o PC" (guia visual) e em "Monte seu PC 64" (jogo prático).
 */

export const HARDWARE_CATEGORIES = [
  { id: 'all', label: 'Todas (12)' },
  { id: 'interna', label: 'Peças Internas (8)' },
  { id: 'periferico', label: 'Externas e Periféricos (4)' },
];

export const HARDWARE_CATALOG = [
  // =========================================================
  // PEÇAS INTERNAS (8)
  // =========================================================
  {
    id: 'cpu',
    name: 'Processador (CPU)',
    shortName: 'CPU',
    category: 'interna',
    image: '/images/hardware/cpu.png',
    svgPartId: 'cpu',
    shortRole: 'É o cérebro do computador: faz cálculos e executa as instruções de todos os programas.',
    whatIs:
      'A CPU (Unidade Central de Processamento) é o chip principal do computador. Cada clique, cálculo, vídeo ou comando de jogo passa por ela bilhões de vezes por segundo.',
    howToRecognize:
      'Peça pequena e quadrada com tampa metálica cinza em cima e dezenas de contatos dourados (ou pinos finos) na parte de baixo.',
    dailyExample:
      'Quando você abre um jogo 3D ou calcula uma fórmula na planilha, é a CPU que processa tudo em frações de segundo.',
  },
  {
    id: 'ram',
    name: 'Memória RAM',
    shortName: 'RAM',
    category: 'interna',
    image: '/images/hardware/ram.png',
    svgPartId: 'ram',
    shortRole: 'Memória temporária super rápida usada pelos programas que estão abertos agora.',
    whatIs:
      'A Memória RAM funciona como a "mesa de estudos" do computador: guarda temporariamente tudo o que você está usando no momento. Quando o PC desliga, ela é esvaziada.',
    howToRecognize:
      'Pente retangular fino e comprido, geralmente verde ou preto, com vários chips escuros enfileirados e uma fileira de contatos dourados embaixo.',
    dailyExample:
      'Abrir várias abas no navegador ao mesmo tempo sem o computador travar depende diretamente de ter boa Memória RAM.',
  },
  {
    id: 'ssd',
    name: 'SSD (Armazenamento Rápido)',
    shortName: 'SSD',
    category: 'interna',
    image: '/images/hardware/ssd.png',
    svgPartId: 'ssd',
    shortRole: 'Guarda o sistema, jogos e arquivos permanentemente com altíssima velocidade.',
    whatIs:
      'O SSD (Unidade de Estado Sólido) armazena tudo em chips de memória flash, sem peças móveis. Por isso liga o Windows e abre jogos muito mais rápido que um HD antigo.',
    howToRecognize:
      'Pode ser uma caixinha fina e leve de 2,5 polegadas (tipo um pequeno retângulo preto/metálico) ou um cartãozinho fino estilo "chiclete" (modelo M.2).',
    dailyExample:
      'Ligar o computador em menos de 15 segundos e carregar fases de jogos quase instantaneamente.',
  },
  {
    id: 'hd',
    name: 'HD (Disco Rígido)',
    shortName: 'HD',
    category: 'interna',
    image: '/images/hardware/hd.png',
    svgPartId: null,
    shortRole: 'Armazena grandes quantidades de arquivos usando discos magnéticos que giram.',
    whatIs:
      'O HD (Hard Disk) guarda fotos, vídeos, músicas e documentos de forma permanente em discos metálicos internos que giram em alta velocidade.',
    howToRecognize:
      'Bloco retangular mais pesado e grosso (3,5 polegadas), com tampa metálica prateada em cima e placa de circuitos verde visível na parte de baixo.',
    dailyExample:
      'Guardar milhares de fotos da escola, vídeos longos e backups grandes gastando menos por gigabyte.',
  },
  {
    id: 'placa-mae',
    name: 'Placa-Mãe',
    shortName: 'Placa-Mãe',
    category: 'interna',
    image: '/images/hardware/placa-mae.png',
    svgPartId: 'placa-mae',
    shortRole: 'Conecta e permite a comunicação entre todas as peças do computador.',
    whatIs:
      'A Placa-Mãe é a grande placa principal dentro do gabinete. Ela tem trilhas elétricas e encaixes (slots) onde CPU, RAM, SSD, placa de vídeo e cabos são ligados.',
    howToRecognize:
      'A maior placa retangular do computador, cheia de trilhas, encaixes compridos (RAM e vídeo), um quadrado central (CPU) e conectores USB na lateral.',
    dailyExample:
      'Sem a Placa-Mãe, o teclado que você aperta não conseguiria "conversar" com o processador nem mostrar letras no monitor.',
  },
  {
    id: 'gpu',
    name: 'Placa de Vídeo (GPU)',
    shortName: 'Placa de Vídeo',
    category: 'interna',
    image: '/images/hardware/placa-video.png',
    svgPartId: 'gpu',
    shortRole: 'Desenha gráficos 3D, animações, vídeos em alta definição e jogos pesados.',
    whatIs:
      'A Placa de Vídeo (GPU) é um processador especializado em imagens. Ela calcula luzes, sombras, texturas e movimentos para deixar jogos e vídeos super fluidos.',
    howToRecognize:
      'Peça grande e robusta com 1, 2 ou 3 ventoinhas visíveis, um conector longo embaixo (PCIe) e saídas HDMI/DisplayPort na lateral metálica.',
    dailyExample:
      'Rodar jogos 3D, editar vídeos da escola ou trabalhar com modelagem 3D sem engasgos.',
  },
  {
    id: 'fonte',
    name: 'Fonte de Alimentação',
    shortName: 'Fonte',
    category: 'interna',
    image: '/images/hardware/fonte.png',
    svgPartId: 'fonte',
    shortRole: 'Recebe a energia da tomada e distribui voltagens seguras para cada peça.',
    whatIs:
      'A Fonte de Alimentação transforma a energia elétrica da parede na tensão certa que a placa-mãe, o processador, o SSD e a placa de vídeo precisam para funcionar sem queimar.',
    howToRecognize:
      'Caixa metálica quadrada/retangular pesada, geralmente preta ou cinza, com grade de ventilação, botão liga/desliga atrás e vários cabos coloridos ou pretos saindo dela.',
    dailyExample:
      'É ela que garante energia estável para o PC inteiro quando você aperta o botão Power do gabinete.',
  },
  {
    id: 'cooler',
    name: 'Cooler (Resfriamento)',
    shortName: 'Cooler',
    category: 'interna',
    image: '/images/hardware/cooler.png',
    svgPartId: 'cooler',
    shortRole: 'Retira o calor do processador para evitar superaquecimento e travamentos.',
    whatIs:
      'Como o processador esquenta muito durante o uso, o Cooler combina um bloco metálico (dissipador) com uma ventoinha que sopra o ar quente para longe.',
    howToRecognize:
      'Ventoinha (hélice de plástico) presa a um bloco com aletas de alumínio/cobre metálico que fica encaixado bem em cima da CPU.',
    dailyExample:
      'Permite jogar ou assistir aulas por horas seguidas sem o computador esquentar demais e desligar sozinho.',
  },

  // =========================================================
  // EXTERNAS E PERIFÉRICOS (4)
  // =========================================================
  {
    id: 'gabinete',
    name: 'Gabinete',
    shortName: 'Gabinete',
    category: 'periferico',
    image: '/images/hardware/gabinete.png',
    svgPartId: null,
    shortRole: 'A "armadura" externa que protege, organiza e ajuda a ventilar todas as peças internas.',
    whatIs:
      'O Gabinete (muitas vezes chamado erradamente de "CPU") é a caixa onde ficam presas a placa-mãe, a fonte, o SSD e as ventoinhas, protegendo tudo contra poeira e batidas.',
    howToRecognize:
      'Torre retangular de metal/plástico (às vezes com lateral transparente), botão de ligar na frente e entradas USB e de fone.',
    dailyExample:
      'Mantém todas as peças organizadas em um só lugar sobre ou sob a mesa do laboratório.',
  },
  {
    id: 'monitor',
    name: 'Monitor',
    shortName: 'Monitor',
    category: 'periferico',
    image: '/images/hardware/monitor.png',
    svgPartId: null,
    shortRole: 'Periférico de saída que exibe imagens, textos, vídeos e jogos na tela.',
    whatIs:
      'O Monitor recebe o sinal de vídeo da placa-mãe ou placa de vídeo (via cabo HDMI ou DisplayPort) e acende milhões de pixels coloridos para formar a imagem.',
    howToRecognize:
      'Tela retangular fina com base de apoio para a mesa, parecida com uma TV, mas feita para ficar de perto.',
    dailyExample:
      'É onde você enxerga esta aula, o mapa do Saber64, seus documentos e desenhos.',
  },
  {
    id: 'teclado',
    name: 'Teclado',
    shortName: 'Teclado',
    category: 'periferico',
    image: '/images/hardware/teclado.png',
    svgPartId: null,
    shortRole: 'Periférico de entrada usado para digitar textos, números e atalhos.',
    whatIs:
      'O Teclado envia comandos ao computador toda vez que você pressiona uma tecla. No Brasil usamos o padrão ABNT2, que possui a tecla "Ç" e acentos dedicados.',
    howToRecognize:
      'Placa retangular com dezenas de teclas organizadas em fileiras (QWERTY), barra de espaço comprida embaixo e setas direcionais.',
    dailyExample:
      'Digitar trabalhos escolares, pesquisas na internet e treinar velocidade no Turbo Teclas 64.',
  },
  {
    id: 'mouse',
    name: 'Mouse',
    shortName: 'Mouse',
    category: 'periferico',
    image: '/images/hardware/mouse.png',
    svgPartId: null,
    shortRole: 'Periférico de entrada que move o ponteiro na tela para clicar, arrastar e rolar.',
    whatIs:
      'O Mouse possui um sensor óptico embaixo que detecta o movimento da sua mão na mesa, além de botão esquerdo, botão direito e rodinha (scroll) no centro.',
    howToRecognize:
      'Dispositivo ergonômico que cabe na palma da mão, com 2 botões principais na frente, uma rodinha no meio e fio USB (ou conexão sem fio).',
    dailyExample:
      'Apontar e clicar em ícones, arrastar arquivos para pastas e treinar na Academia do Mouse 64.',
  },
];

export function getHardwareById(id) {
  return HARDWARE_CATALOG.find((item) => item.id === id) || null;
}
