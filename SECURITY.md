# Segurança e privacidade do portefólio

O site é uma montra pública, não um sistema de acesso às aplicações privadas. Todo o HTML, JavaScript, imagens, API, MCP, WebMCP, ficheiros de descoberta e conteúdo do repositório público devem ser tratados como informação pública. Não publicar segredos, dados pessoais de terceiros, exportações, bases de dados, configurações privadas, código de aplicações privadas ou capturas com dados reais identificáveis.

- Manter o código e os dados de aplicações privadas em repositórios e ambientes separados, com controlo de acesso no servidor. Nunca confiar em ocultação visual, robots.txt ou URLs difíceis de adivinhar.
- Guardar credenciais em gestores de segredos e variáveis protegidas de cada ambiente; não as colocar em Git, no frontend ou em logs públicos.
- Usar apenas informação autorizada no catálogo. Revisão manual das imagens, metadados, ligações, documentação e exemplos antes de publicar. As demonstrações utilizam dados fictícios e não comunicam com as aplicações privadas.
- A API e o MCP são públicos e de leitura: não adicionar acesso a bases de dados privadas, ficheiros locais, execução de comandos, credenciais ou ações administrativas. A limitação de pedidos não é autenticação.
- Antes de publicar, executar npm run check e npm test, rever o diff e confirmar os recursos públicos. Os testes de privacidade detetam alguns padrões e extensões; não substituem uma auditoria de segredos no histórico Git, a análise de imagens ou a revisão humana. O gitignore não retira ficheiros já versionados.
- Se uma credencial tiver sido publicada, revogá-la e substituí-la imediatamente; remover do histórico e verificar cópias, caches e outros locais de exposição. Não incluir valores de segredos em relatórios ou issues públicos.
- Rever separadamente os repositórios externos ligados pelo portefólio, as permissões GitHub/Cloudflare, MFA e alertas de dependências. Publicar apenas informação que possa ser lida por qualquer visitante.
