export const origin = 'https://dfcoelho.com';
export const repository = 'https://github.com/danielfilipemc-cloud/portfolio-pessoal';
export const ardPath = '/.well-known/ard.json';
export const legacyArdPath = '/.well-known/ai-catalog.json';
export const ardType = 'application/ai-catalog+json';

export const homeCopy = {
  title: 'Daniel Coelho · Portefólio pessoal',
  description: 'Portefólio pessoal de Daniel Coelho. Aplicações, painéis e automações construídos para explorar problemas concretos.',
  lead: 'Construo aplicações, ferramentas e automações.',
  intro: 'Venho da telemática e da gestão técnica de frotas. Hoje exploro o desenvolvimento de produtos digitais com inteligência artificial, da ideia à implementação.',
  highlights: 'Uma seleção dos projetos que melhor representam o meu trabalho.',
  demonstrations: 'Três pequenas experiências independentes, com dados fictícios e sem contas nem acesso a informação privada.',
  ecosystem: 'Áreas de interesse, cinco famílias de projetos. As ligações abaixo são temáticas; não significam integração técnica.',
  archive: 'Marcos verificáveis do próprio portefólio, não datas de lançamento das aplicações.',
  bio: [
    'A experiência em telemática ensinou-me a trabalhar com equipamentos, dados e problemas operacionais. Essa forma de pensar está na origem de muitos dos meus projetos.',
    'Utilizo IA para investigar, desenvolver e testar. Prefiro soluções úteis, simples de utilizar e que respeitem a privacidade. As decisões e a validação dos resultados continuam a ser da minha responsabilidade.',
  ],
};

export const aiGuide = {
  "heading": "Explorar com IA",
  "intro": "O próprio portefólio é uma experiência de integração com agentes. O catálogo pode ser consultado por ferramentas de IA através de um servidor MCP e de uma API pública de leitura.",
  "questions": [
    "Que projetos posso experimentar?",
    "Que tecnologias estão documentadas?",
    "Que projetos exploram conhecimento e automação?"
  ],
  "label": "Endereço MCP para clientes compatíveis"
};

export const demonstrations = {
  'cabaz-certeiro': {
    link: 'Comparar um cabaz',
    title: 'Quanto custa o cabaz?',
    description: 'Escolhe quantidades e compara duas lojas fictícias. Esta é uma demonstração criada para o portefólio, não a aplicação original nem preços atuais.',
  },
  'dashboard-financas': {
    link: 'Simular um orçamento',
    title: 'Um mês em números.',
    description: 'Ajusta os rendimentos e despesas de um orçamento fictício. Demonstração independente para o portefólio; não utiliza dados financeiros pessoais nem reproduz toda a aplicação.',
  },
  essencia: {
    link: 'Explorar conceitos',
    title: 'Uma ideia, várias ligações.',
    description: 'Explora uma pequena biblioteca de exemplo e descobre relações entre conceitos. Esta demonstração ilustrativa foi criada para o portefólio; não é a biblioteca pessoal nem o motor de pesquisa original da Essência.',
  },
};

export const families = [
  ['Conhecimento e quotidiano', 'Ferramentas para organizar informação, aprendizagem e decisões pessoais.', ['essencia', 'masterclass', 'cabaz-certeiro', 'nutritrack', 'dashboard-financas']],
  ['Mercados e análise', 'Explorações de dados financeiros e risco.', ['quantfolio', 'cryptolab', 'cryptoshield']],
  ['Território e comunidade', 'Informação local, escuta e exploração de Portugal.', ['onde-hub', 'sentinel', 'desconhecida']],
  ['Operação e gestão', 'Ferramentas para acompanhar processos e pessoas.', ['gps-dashboard', 'aura', 'imocrm']],
  ['Multimédia e automação', 'Coordenar agentes e transformar tarefas repetitivas em fluxos digitais.', ['ecossistema-ia', 'clip-farm', 'discord-bot', 'resumo-matinal-cloud', 'portefolio']],
];

export const milestones = [
  ['2026-12-01', '01 dez. 2026', 'Uma primeira coleção', 'Oito projetos documentados e uma identidade editorial para o catálogo.'],
  ['2026-12-02', '02 dez. 2026', 'Recuperação do arquivo', 'Dezasseis fichas, incluindo CryptoLab e Dashboard Finanças, com capturas e logótipos recuperados.'],
];

export const selectedWork = {
  "essencia": {
    "color": "#dce8df",
    "focus": "Conhecimento e pesquisa",
    "kind": "Captura de arquivo"
  },
  "desconhecida": {
    "color": "#e8deee",
    "focus": "Privacidade e moderação",
    "kind": "Site informativo"
  },
  "sentinel": {
    "color": "#dce6ee",
    "focus": "Território e fontes públicas",
    "kind": "Identidade visual"
  },
  "gps-dashboard": {
    "color": "#dbe4e9",
    "focus": "Operações e integração de dados",
    "kind": "Identidade visual"
  },
  "aura": {
    "color": "#e8e4d8",
    "focus": "Gestão e arquitetura de produto",
    "kind": "Identidade visual"
  },
  "cryptoshield": {
    "color": "#dce4df",
    "focus": "Monitorização e análise de risco",
    "kind": "Apresentação editorial"
  }
};

export const workMethod = [
  [
    "01",
    "Investigar",
    "Perceber a necessidade, as fontes e as limitações."
  ],
  [
    "02",
    "Construir",
    "Transformar requisitos em interfaces e funcionalidades."
  ],
  [
    "03",
    "Validar",
    "Testar resultados, acessibilidade e privacidade."
  ],
  [
    "04",
    "Evoluir",
    "Rever decisões a partir do que funciona e do que falta."
  ]
];
export const projectValue = {
  "essencia": "Encontra ideias pelo seu significado, relaciona fontes e conceitos e escolhe entre biblioteca local ou sincronização com conta.",
  "desconhecida": "Um espaço de escrita privada com revisão humana, pensado para proteger quem partilha experiências.",
  "sentinel": "Reúne informação territorial num mapa, com indicação das fontes e revisão das contribuições.",
  "gps-dashboard": "Transforma relatórios de frota em indicadores, estado de equipamentos e prioridades de intervenção.",
  "aura": "Reúne alunos, avaliações, treino e recuperação num espaço de gestão personalizável em desenvolvimento.",
  "cryptoshield": "Acompanha ativos, limites e histórico de risco com evidências que ajudam a interpretar o mercado."
};

export const toolkit = ['JavaScript', 'React', 'TypeScript', 'Python', 'Node.js', 'PostgreSQL', 'Supabase', 'Cloudflare', 'Whisper'];
