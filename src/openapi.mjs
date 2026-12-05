import { origin } from '../site-content.mjs';
import { accesses, statuses, areas, maxQueryLength, slugPattern } from './catalogue.mjs';

const text = { type: 'string' };
const url = { type: 'string', format: 'uri' };
const slug = { type: 'string', pattern: slugPattern };
const summaryFields = {
  slug, name: text, area: { type: 'string', enum: areas },
  access: { type: 'string', enum: accesses }, accessLabel: text, status: { type: 'string', enum: statuses }, statusLabel: text, summary: text, url,
};
const labelledLink = { type: 'object', required: ['label', 'url'], properties: { label: text, url } };
const json = (schema, description) => ({ description, content: { 'application/json': { schema } } });
const reference = (name) => ({ $ref: '#/components/schemas/' + name });
const error = (description) => json(reference('Error'), description);

export const openapiType = 'application/vnd.oai.openapi+json';
export const openApi = {
  openapi: '3.1.1',
  info: {
    title: 'Catálogo de projetos de Daniel Coelho',
    version: '1.1.0',
    description: 'API pública, só de leitura, das fichas do portefólio pessoal.',
  },
  servers: [{ url: origin }],
  externalDocs: { url: origin + '/api', description: 'Guia de utilização' },
  security: [],
  paths: {
    '/api/projects': {
      get: {
        operationId: 'listProjects',
        summary: 'Listar, pesquisar e filtrar projetos',
        parameters: [
          { name: 'q', in: 'query', schema: { type: 'string', maxLength: maxQueryLength }, description: 'Pesquisa por termos sem distinção de acentos ou maiúsculas.' },
          { name: 'area', in: 'query', schema: summaryFields.area, description: 'Área do projeto.' },
          { name: 'access', in: 'query', schema: summaryFields.access, description: 'Modalidade de acesso.' },
          { name: 'status', in: 'query', schema: summaryFields.status, description: 'Estado de desenvolvimento.' },
        ],
        responses: {
          200: json(reference('ProjectList'), 'Projetos encontrados e filtros disponíveis.'),
          400: error('Parâmetros inválidos, desconhecidos ou repetidos.'),
        },
      },
    },
    '/api/projects/{slug}': {
      get: {
        operationId: 'getProject',
        summary: 'Consultar uma ficha pública',
        parameters: [{ name: 'slug', in: 'path', required: true, schema: slug, example: 'cryptolab' }],
        responses: { 200: json(reference('ProjectDetail'), 'Ficha do projeto.'), 404: error('Projeto inexistente.') },
      },
    },
  },
  components: {
    schemas: {
      ProjectList: {
        type: 'object',
        required: ['count', 'items', 'filters'],
        properties: {
          count: { type: 'integer', minimum: 0 },
          items: { type: 'array', items: reference('ProjectSummary') },
          filters: {
            type: 'object', required: ['areas', 'accesses', 'statuses'],
            properties: {
              areas: { type: 'array', items: summaryFields.area },
              accesses: { type: 'object', additionalProperties: text },
              statuses: { type: 'object', additionalProperties: text },
            },
          },
        },
      },
      ProjectSummary: {
        type: 'object', required: Object.keys(summaryFields), properties: summaryFields,
      },
      ProjectDetail: {
        type: 'object',
        required: [...Object.keys(summaryFields), 'description', 'features', 'evidence'],
        properties: {
          ...summaryFields, description: text, features: { type: 'array', items: text }, evidence: text,
          link: labelledLink,
          related: { type: 'array', items: {
            type: 'object', required: ['slug', 'label', 'url'], properties: { slug, label: text, url },
          } },
          image: {
            type: 'object', required: ['url', 'alt', 'caption'], properties: { url, alt: text, caption: text },
          },
          demonstration: {
            type: 'object', required: ['title', 'description', 'url'], properties: { title: text, description: text, url },
          },
          technologies: {
            type: 'object', required: ['items', 'source'],
            properties: { items: { type: 'array', items: text }, source: url },
          },
        },
      },
      Error: {
        type: 'object', required: ['error'], properties: { error: text },
      },
    },
  },
};
