function toolResult(data, isError = false) {
  return {
    content: [{ type: 'text', text: JSON.stringify(data) }],
    structuredContent: data,
    ...(isError && { isError: true }),
  };
}

async function read(path, signal) {
  try {
    const response = await fetch(path, { headers: { Accept: 'application/json' }, credentials: 'omit', signal });
    const data = await response.json();
    return toolResult(data, !response.ok);
  } catch {
    return toolResult({ error: 'Não foi possível consultar o catálogo.' }, true);
  }
}

const properties = {
  q: { type: 'string', maxLength: 120, description: 'Termos a pesquisar no nome, resumo, área ou acesso.' },
  area: { type: 'string', description: 'Nome da área conforme filters.areas do catálogo.' },
  access: { type: 'string', description: 'Código de acesso conforme filters.accesses do catálogo.' },
  status: { type: 'string', description: 'Código de estado conforme filters.statuses do catálogo.' },
  slug: { type: 'string', pattern: '^[a-z0-9]+(?:-[a-z0-9]+)*$', description: 'Identificador devolvido na pesquisa, por exemplo cryptolab.' },
};

function catalogueTool(name, description, fields, required, execute) {
  return {
    name,
    description,
    annotations: { readOnlyHint: true },
    inputSchema: {
      type: 'object',
      additionalProperties: false,
      properties: Object.fromEntries(fields.map((field) => [field, properties[field]])),
      ...(required.length && { required }),
    },
    execute(input, { signal } = {}) {
      if (!input || typeof input !== 'object' || Array.isArray(input)
        || Object.entries(input).some(([field, value]) => !fields.includes(field) || typeof value !== 'string')
        || required.some((field) => !input[field]?.trim())) {
        return toolResult({ error: 'Parâmetros inválidos.' }, true);
      }
      return execute(input, signal);
    },
  };
}

function list(params, signal) {
  const search = new URLSearchParams(Object.entries(params).filter(([, value]) => value.trim()));
  return read('/api/projects' + (search.size ? '?' + search : ''), signal);
}

const tools = [
  catalogueTool('listar_projetos', 'Lista as fichas públicas do portefólio. Pode filtrar por área, acesso e estado.', ['area', 'access', 'status'], [], list),
  catalogueTool('pesquisar_projetos', 'Pesquisa as fichas por termos, com filtros opcionais de área, acesso e estado.', ['q', 'area', 'access', 'status'], ['q'], list),
  catalogueTool('consultar_projeto', 'Consulta uma ficha pelo identificador, incluindo funcionalidades, acesso e ligações públicas.', ['slug'], ['slug'], ({ slug }, signal) => (
    /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)
      ? read('/api/projects/' + slug, signal)
      : toolResult({ error: 'Identificador inválido.' }, true)
  )),
];

function registerTools() {
  const context = typeof document.modelContext?.registerTool === 'function' ? document.modelContext : navigator.modelContext;
  if (typeof context?.registerTool !== 'function') return;

  const lifecycle = new AbortController();
  for (const tool of tools) {
    try {
      Promise.resolve(context.registerTool(tool, { signal: lifecycle.signal })).catch(() => {});
    } catch {
      // The site's catalogue is usable when the browser cannot register tools.
    }
  }
  addEventListener('pagehide', () => lifecycle.abort(), { once: true });
}

registerTools();
addEventListener('pageshow', (event) => {
  if (event.persisted) registerTools();
});
