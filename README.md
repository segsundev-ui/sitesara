# Sara · fé, formação e missão

A página inicial fica em `public/index.html`. Os textos completos estão em `public/historia/index.html`, `public/missoes/index.html` e `public/formacao/index.html`. Edite os textos em português nos arquivos HTML e as traduções em `public/language.js`. O parâmetro `?lang=en` abre a versão inglesa. O comando `node build.mjs` verifica os arquivos e os links internos sem reescrever o conteúdo.

## Formulário para compartilhar

Use [vaicomsara.site/forms/](https://www.vaicomsara.site/forms/) ou a [versão em inglês](https://www.vaicomsara.site/forms/?lang=en). O formulário da página inicial continua em `/#partner`. Os dois usam o mesmo Apps Script, as mesmas regras de validação e o mesmo número do WhatsApp em `public/config.js`. Para mudar os campos, mantenha os nomes sincronizados em `public/index.html` e `public/forms/index.html`.

## Visualizar

Na pasta do projeto, com Node.js 20 ou superior, execute `node preview.mjs` e acesse http://127.0.0.1:4173/. Pare com Ctrl+C. O servidor de prévia só atende o próprio computador.

## WhatsApp

Em public/config.js, preencha window.SARA_WHATSAPP com o número público da Sara incluindo país e DDD, apenas dígitos. Enquanto estiver vazio, o botão mostra Em breve. A mensagem acompanha o idioma escolhido e o visitante decide se quer enviá-la. Nenhum dado do formulário é incluído na conversa.

## Valores em inglês

A versão em inglês mostra equivalentes em USD ao lado dos valores originais em BRL. A consulta HTTPS ao Frankfurter usa a referência do BCE e não inclui dados do formulário. Se falhar, uma referência local datada pode ser usada por até sete dias. Sem referência recente, o site mantém BRL. O campo do formulário e a planilha usam sempre reais.

## Link Pix

Em public/config.js, window.SARA_PIX_KEY exibe a chave Pix de telefone e permite copiá-la. Preencha window.SARA_PIX_URL com o link público HTTPS de pagamento fornecido pelo banco da Sara para habilitar o botão de pagamento. Use uma URL reutilizável e confira o beneficiário antes da publicação. Não use uma chave Pix ou o código Pix Copia e Cola nesse campo. Sem URL válida o botão permanece visível e desativado com o aviso Em breve. O link abre em outra aba e não registra pagamentos na planilha.

## Conectar o Google

1. Entre no [Apps Script](https://script.google.com/) com a conta pessoal da Sara definida para este site. Crie um projeto independente e cole todo o conteúdo de [google/Code.gs](google/Code.gs) no arquivo de código. O script confere a conta por uma impressão digital SHA-256 do endereço. Se a conta for outra, a configuração é interrompida. O endereço não precisa ser digitado no código.
2. Salve o projeto, selecione **configurar**, execute e autorize o acesso. O registro de execução mostra o link da planilha e a conta de envio e recebimento. A primeira execução cria **Sara Maia — Controle de mantenedores**. Repetir a configuração no mesmo projeto reutiliza a planilha e atualiza o cabeçalho, o formato e o resumo. A configuração não envia e-mail.
3. Em **Implantar → Nova implantação → Aplicativo da Web**, escolha executar como você e acesso para **Qualquer pessoa**, inclusive visitantes sem login. Se a organização impedir acesso anônimo, a integração pública não funcionará nessa conta. Copie a URL terminada em /exec. Para atualizar o código depois, edite a implantação existente e selecione uma nova versão.
4. Cole a URL em public/config.js entre as aspas de window.SARA_SCRIPT. A URL é pública. Não insira tokens, senhas ou credenciais no site. O formulário fica desabilitado até a configuração. A prévia local também usa o serviço real depois disso.
5. Abra /#partner em janela privada e envie um registro de teste. Confira a confirmação, a linha na aba Apoios e o recebimento pela Sara. Teste também a versão em inglês pelo seletor EN após um minuto. Exclua os registros de teste. Não execute doPost pelo editor, pois ele espera uma requisição HTTP.

### Avisos e acompanhamento

Cada formulário válido registrado com um protocolo novo gera uma tentativa de envio da conta da Sara para a própria conta. O remetente aparece como **Sara Maia | Site de mantenedores**. O assunto identifica o site, o tipo de apoio e o início do protocolo. O corpo traz data, identificação do visitante, telefone, valor, mensagem e um link para a linha na planilha. Se a planilha for reordenada, localize a entrada pelo protocolo completo na coluna A. Para contatar o visitante, use o endereço indicado no corpo do aviso.

- **Apoios** guarda um registro por intenção, com filtros, cabeçalho fixo e valores em reais. A coluna K mostra o estado do aviso. A coluna L permite escolher Novo, Em contato, Confirmado ou Encerrado. As colunas M e N guardam o telefone internacional e o país. Preserve os nomes das abas e a ordem das colunas.
- **Resumo** mostra quantos formulários foram registrados, quantos aguardam contato e quantos avisos precisam de atenção. Os valores mensais e as ofertas únicas ficam separados e excluem registros encerrados. São intenções declaradas, sem verificação de pagamento. A configuração recria o intervalo A1:B7 dessa aba.

A confirmação ao visitante indica que o registro foi salvo. Se o envio falhar, o registro continua na planilha. Filtre a coluna K por **Verificar envio** ou **Pendente** e confira a caixa de e-mail e as cotas da conta. **Enviado** indica que o Google aceitou a solicitação. Não há reenvio automático. Restrinja o compartilhamento da planilha a quem deve acompanhar os dados.

Para atualizar uma implantação existente, substitua o código no mesmo projeto, execute **configurar** com a conta da Sara e publique uma nova versão da implantação. O teste local `node test-google.mjs` usa dados fictícios e serviços simulados. A formatação de telefones usa libphonenumber-js 1.13.18 localmente (licença em public/vendor/LICENSE).

A proteção contra abuso inclui validação, campo oculto, bloqueio de gravações simultâneas e limites temporários em cache por e-mail e volume geral. Esses limites são aproximados e não impedem todo spam. A mesma tentativa com os mesmos campos na página aberta reutiliza o protocolo. Recarregar a página cria uma nova tentativa. Monitore as cotas do Google e a planilha.

## Publicar na Render como Static Site

[Abra o painel da Render](https://dashboard.render.com/) e escolha **New → Static Site**. Conecte o repositório do projeto. A tabela pressupõe que `build.mjs`, `render.yaml` e a pasta `public/` estão na raiz do repositório.

| Campo no painel | O que preencher |
| --- | --- |
| **Name** | `sara-missoes` ou outro nome disponível |
| **Branch** | `main` se essa for a branch de publicação. Caso contrário, selecione a branch que contém o site |
| **Root Directory** | Deixe em branco. Se o projeto estiver em uma subpasta do repositório, informe o caminho até a pasta que contém `build.mjs` |
| **Build Command** | `node build.mjs` |
| **Publish Directory** | `public` |
| **Auto-Deploy** | `On Commit` para publicar automaticamente a cada push ou merge na branch selecionada |
| **Environment Variables** | Nenhuma |
| **Redirects/Rewrites** | Nenhuma regra. Cada página tem seu próprio index.html |

Clique em **Deploy Static Site**. O comando de build confere os arquivos locais e os links internos. A Render publica somente o conteúdo de `public/`. O projeto dispensa instalação de pacotes, porta e comando de inicialização. Se o painel pedir **Start Command**, confira se selecionou **Static Site**.

### Antes de colocar o site no ar

- Confirme com a Sara os dados bancários, a autorização para publicar as fotos e as contas, o e-mail de destino e o texto de consentimento. As informações em `public/` ficam acessíveis a qualquer visitante.
- Edite [public/config.js](public/config.js) e envie as alterações para a branch escolhida. O endereço público do Google Apps Script fica em `window.SARA_SCRIPT`, com final `/exec`. O e-mail de destino fica no Google. Guarde senhas, tokens e credenciais fora do site.
- Sem o endereço do script, o formulário fica desativado. Enquanto `window.SARA_PIX_URL` e `window.SARA_WHATSAPP` estiverem vazios, os respectivos botões mostram **Em breve**.

### Cabeçalhos da configuração manual

No painel do site, abra **Headers** e cadastre uma regra por linha. Copie cada valor inteiro, inclusive a política de segurança. Os endereços em `connect-src` permitem o envio ao Google e a consulta da cotação em dólar.

| Path | Name | Value |
| --- | --- | --- |
| `/*` | `Content-Security-Policy` | `default-src 'self'; connect-src https://script.google.com https://script.googleusercontent.com https://api.frankfurter.dev; base-uri 'none'; object-src 'none'; frame-ancestors 'none'; form-action 'none'` |
| `/*` | `X-Content-Type-Options` | `nosniff` |
| `/*` | `Referrer-Policy` | `no-referrer` |
| `/*` | `Permissions-Policy` | `camera=(), microphone=(), geolocation=()` |
| `/img/*` | `Cache-Control` | `public, max-age=604800` |

### Alternativa com o arquivo render.yaml

Para aplicar as configurações e os cabeçalhos de uma só vez, use **New → Blueprint** com o [render.yaml](render.yaml) na raiz do repositório. Revise o nome do serviço antes de aplicar. Escolha apenas um método para evitar criar dois sites.

### Conferir a publicação

1. Nos logs, procure a mensagem `Arquivos e links internos verificados.` Se o build não encontrar `build.mjs`, confira **Root Directory** e a branch. Se a página inicial retornar 404, confira **Publish Directory** e a presença de `public/index.html`.
2. Abra a URL `.onrender.com` fornecida pela Render em janela privada e no celular. Teste `/historia/`, `/missoes/#marajo`, `/formacao/`, `/#brasil`, `/#school`, `/#exemplo` e `/#partner`. Alterne PT/EN e confira a cotação.
3. Com o Google configurado, envie uma intenção de apoio de teste. Confira a linha na planilha e o e-mail da Sara. Verifique se Pix e WhatsApp apontam para os destinos corretos antes de divulgar o endereço.

Consulte a documentação da Render sobre [sites estáticos](https://render.com/docs/static-sites), [cabeçalhos HTTP](https://render.com/docs/static-site-headers), [deploy automático](https://render.com/docs/deploys) e [Blueprint](https://render.com/docs/blueprint-spec). Para o formulário, consulte [Aplicativos da Web](https://developers.google.com/apps-script/guides/web) e [Content Service](https://developers.google.com/apps-script/guides/content).

## Prévias de compartilhamento

Compartilhe a página inicial pelo endereço https://www.vaicomsara.site/ sem parâmetros. A primeira imagem Open Graph é a foto quadrada em public/social/sara.jpg (720 × 720). A alternativa horizontal e as imagens das páginas internas usam JPEGs de 1200 × 630 com URLs públicas do GitHub. Ao trocar os arquivos horizontais, atualize o identificador do commit nas URLs correspondentes.
