export const origin = 'https://danielcoelho.danielfilipemc.workers.dev';
export const repository = 'https://github.com/danielfilipemc-cloud/portfolio-pessoal';
export const ardPath = '/.well-known/ard.json';
export const legacyArdPath = '/.well-known/ai-catalog.json';
export const ardType = 'application/ai-catalog+json';

export const homeCopy = {
  title: 'Daniel Coelho · Portefólio pessoal',
  description: 'Portefólio pessoal de Daniel Coelho. Aplicações, painéis e automações construídos para explorar problemas concretos.',
  lead: 'Um laboratório pessoal de ideias.',
  intro: 'Aplicações, painéis e automações que construí para explorar problemas concretos, aprender e transformar curiosidade em ferramentas.',
  highlights: 'Uma seleção de interfaces recuperadas, da lista de compras à leitura de dados financeiros.',
  demonstrations: 'Três pequenas experiências independentes, com dados fictícios e sem contas nem acesso a informação privada.',
  ecosystem: 'Dez áreas de interesse, cinco famílias de projetos. As ligações abaixo são temáticas; não significam integração técnica.',
  archive: 'Marcos verificáveis do próprio portefólio, não datas de lançamento das aplicações.',
  bio: [
    'Sou Daniel Coelho. Gosto de perceber como as coisas funcionam e de construir ferramentas a partir dessa curiosidade.',
    'Este portefólio é um registo pessoal desse trabalho. Reúne projetos que nasceram de perguntas diferentes, da organização de uma biblioteca à exploração de informação sobre Portugal.',
  ],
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
  ['Conhecimento e quotidiano', 'Ferramentas para organizar informação e decisões pessoais.', ['essencia', 'cabaz-certeiro', 'nutritrack', 'dashboard-financas']],
  ['Mercados e análise', 'Explorações de dados financeiros e risco.', ['quantfolio', 'cryptolab', 'cryptoshield']],
  ['Território e comunidade', 'Informação local, escuta e exploração de Portugal.', ['onde-hub', 'sentinel', 'desconhecida']],
  ['Operação e gestão', 'Ferramentas para acompanhar processos e pessoas.', ['gps-dashboard', 'aura', 'imocrm']],
  ['Multimédia e automação', 'Transformar tarefas repetitivas em fluxos digitais.', ['clip-farm', 'discord-bot', 'resumo-matinal-cloud']],
];

export const milestones = [
  ['2026-12-01', '01 dez. 2026', 'Uma primeira coleção', 'Oito projetos documentados e uma identidade editorial para o catálogo.'],
  ['2026-12-02', '02 dez. 2026', 'Recuperação do arquivo', 'Dezasseis fichas, incluindo CryptoLab e Dashboard Finanças, com capturas e logótipos recuperados.'],
];
