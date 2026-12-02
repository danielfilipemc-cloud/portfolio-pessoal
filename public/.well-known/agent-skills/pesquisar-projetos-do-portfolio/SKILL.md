---
name: pesquisar-projetos-do-portfolio
description: Pesquisa e filtra as fichas públicas do portefólio de Daniel Coelho por texto, área e modalidade de acesso.
---

# Pesquisar projetos do portefólio

1. Consulta [a lista de projetos](https://danielcoelho.danielfilipemc.workers.dev/api/projects). Os valores de `filters.areas` e as chaves de `filters.accesses` são os filtros que a API aceita.
2. Usa `q` para palavras do nome ou resumo, `area` para a área e `access` para o código do tipo de acesso. Os filtros combinam-se. Codifica os parâmetros na URL e envia um único valor por campo.
3. Usa `items` e `count` para apresentar os resultados. Para cada resultado, usa `url` para ligar à ficha e `accessLabel` para descrever o acesso à aplicação.

Por exemplo, [listar os projetos de Finanças](https://danielcoelho.danielfilipemc.workers.dev/api/projects?area=Finan%C3%A7as). Se a pesquisa estiver vazia, indica que nenhum projeto corresponde aos critérios. Os resultados contêm apenas o conteúdo editorial do portefólio.

Num navegador com WebMCP, a página inicial disponibiliza `listar_projetos` e `pesquisar_projetos` para as mesmas consultas.
