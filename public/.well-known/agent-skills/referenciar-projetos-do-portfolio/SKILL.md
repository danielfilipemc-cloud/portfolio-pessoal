---
name: referenciar-projetos-do-portfolio
description: Consulta e cita uma ficha pública do portefólio, distinguindo o acesso à aplicação, as demonstrações e as funcionalidades documentadas.
---

# Referenciar um projeto

1. Obtém o identificador do projeto no [catálogo](https://danielcoelho.danielfilipemc.workers.dev/api/projects).
2. Consulta a ficha JSON em `/api/projects/{slug}` ou pede a ficha em `url` com `Accept: text/markdown`. Em WebMCP podes usar `consultar_projeto` com o mesmo identificador.
3. Indica o nome, o tipo de acesso e a informação documentada em `features` ou `evidence`. Cita a URL canónica da ficha. Quando presentes, identifica `link` como ligação à aplicação ou código e `demonstration` como demonstração do portefólio.

Por exemplo, [a ficha do Dashboard Finanças](https://danielcoelho.danielfilipemc.workers.dev/api/projects/dashboard-financas) documenta uma aplicação local e identifica a demonstração com dados fictícios. Se a ficha omitir uma ligação à aplicação, indica apenas o acesso descrito no catálogo.
