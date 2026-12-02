import { origin, repository } from '../site-content.mjs';

export const mcpPath = '/mcp';
export const mcpCardPath = '/mcp/server-card';
export const wellKnownMcpCardPath = '/.well-known/mcp/server-card.json';
export const mcpCardType = 'application/mcp-server-card+json';
export const mcpProtocolVersions = ['2026-07-28', '2025-11-25', '2025-06-18', '2025-03-26'];
export const mcpServerInfo = {
  name: 'dev.workers.danielfilipemc.danielcoelho/portfolio',
  title: 'Portefólio de Daniel Coelho',
  version: '1.0.0',
  description: 'Consulta pública de projetos, tecnologias e informações do portefólio.',
  websiteUrl: origin + '/api#mcp',
};

const remote = { type: 'streamable-http', url: origin + mcpPath, supportedProtocolVersions: mcpProtocolVersions };

export const mcpCard = {
  $schema: 'https://static.modelcontextprotocol.io/schemas/v1/server-card.schema.json',
  ...mcpServerInfo,
  repository: { url: repository, source: 'github' },
  remotes: [remote],
};

export const wellKnownMcpCard = {
  serverInfo: mcpServerInfo,
  protocolVersion: '2025-11-25',
  capabilities: { tools: {} },
  transport: { type: remote.type, endpoint: remote.url },
};
