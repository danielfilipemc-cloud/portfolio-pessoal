import test from 'node:test';
import assert from 'node:assert/strict';
import { projects, status } from '../projects.mjs';
import { listProjects, projectDetail } from '../src/catalogue.mjs';
import { projectFilter, normalize } from '../public/catalogue-search.mjs';

test('all project statuses are defined and consistent across catalogue and detail', () => {
  for (const project of projects) {
    assert.ok(Object.hasOwn(status, project.status));
    assert.equal(projectDetail(project).statusLabel, status[project.status]);
  }
  assert.equal(listProjects('').count, projects.length);
  for (const code of Object.keys(status)) {
    assert.deepEqual(listProjects('', null, null, null, code).items.map(p => p.slug),
      projects.filter(p => p.status === code).map(p => p.slug));
  }
});
test('state composes with area, access, query and technology', () => {
  const match = projectFilter('funcional', 'Finanças', 'local', 'functional');
  assert.equal(match({area:'Finanças',access:'local',status:'functional',text:normalize('Funcional')}),true);
  assert.equal(match({area:'Finanças',access:'local',status:'paused',text:normalize('Funcional')}),false);
  const discord = projects.find(({ slug }) => slug === 'discord-bot');
  assert.deepEqual(listProjects('Discord','Automação','source','python',discord.status).items.map(p=>p.slug),['discord-bot']);
  const otherStatus = Object.keys(status).find(code => code !== discord.status);
  assert.equal(listProjects('Discord','Automação','source','python',otherStatus).count,0);
});
