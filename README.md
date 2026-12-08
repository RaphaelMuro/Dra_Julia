# Site da Dra. Júlia Guimarães

Landing page estática do consultório odontológico da Dra. Júlia Guimarães, em Divinópolis (MG). O objetivo é levar o visitante a agendar pelo WhatsApp ou abrir a rota até o consultório.

## Estrutura

- `index.html`: a página principal.
- `politica-de-privacidade.html`: a política de privacidade, que descreve só o que o site faz.
- `css/estilo.css`: o estilo do site, com as cores, fontes e espaçamentos definidos em variáveis no `:root`.
- `css/documento.css`: o estilo extra da página de política.
- `css/baralho.css` e `js/baralho-tratamentos.js`: a animação da seção de tratamentos (ver abaixo).
- `img/`: as fotos em WebP, em dois tamanhos cada, sem metadados EXIF. `og-dra-julia.jpg` é a prévia de compartilhamento no WhatsApp.
- `fonts/`: as fontes Gilda Display, Pinyon Script e Hanken Grotesk, hospedadas no próprio site (licença SIL OFL 1.1, arquivos de licença incluídos).
- `_headers`: os cabeçalhos de segurança e cache, no formato aceito pelo Netlify e pelo Cloudflare Pages.
- `robots.txt` e `sitemap.xml`.

O site não usa cookies, formulários nem serviços de terceiros carregados na página. Mapa, WhatsApp, avaliações e Instagram são links comuns.

## Animação dos tratamentos

Adaptada de um componente React (`CardDeal`) para JavaScript puro, sem dependências. Ao rolar, a seção fica fixa na tela e 4 tratamentos entram um a um como cartas, subindo dos cantos de baixo, giradas e preenchidas de vinho, até pousar numa grade de 2 colunas (1 no celular). Clínica geral e Uniodonto ficam em texto logo abaixo. A curvatura em tiras do componente original foi retirada porque partia as cartas no Chromium. Depois que pousam, um brilho rosa-dourado segue o ponteiro por trás delas.

- Os textos das cartas vêm da lista `.lista-tratamentos` do `index.html`. Para mudar um tratamento, edite só a lista.
- A lista continua no HTML para leitores de tela e buscadores. O script só monta as cartas por cima dela.
- Com "reduzir movimento" ativado no sistema, ou num navegador sem suporte, o script não roda e a lista aparece normalmente.
- Ajustes (colunas, proporção das cartas, duração em telas, intensidade da sombra de giro) ficam na constante `AJUSTES` no início do script.
- Cores: as cartas são porcelana com texto vinho e fio dourado; em voo, enchem de vinho `#7a3b47` com texto branco; o fundo é vinho escuro `#5e2b36` com brilho rosa-pó e dourado.

## Identidade visual

- **Cores:** porcelana `#fcf8f7`, rosa-chá `#f3e2de`, vinho `#7a3b47` e `#5e2b36`, tinta `#3b2a2e` e dourado `#b08a4a`. Vêm do jaleco rosa e das joias douradas das fotos dela.
- **Fontes:** o nome em letra cursiva (Pinyon Script) lembra o colar com o nome que ela usa. Gilda Display nos títulos e Hanken Grotesk no texto.
- **Retrato:** a moldura oval com fio dourado lembra o espelho de pérolas do consultório.

## Onde está publicado

O site está no GitHub Pages, em https://raphaelmuro.github.io/Dra_Julia/. O GitHub Pages não lê o arquivo `_headers`, então os cabeçalhos de segurança (CSP, HSTS etc.) só passam a valer se o site for movido para Netlify ou Cloudflare Pages. O HTTPS já vem ativo no GitHub Pages.

## Ver no computador

```
python -m http.server 8411
```

Depois, abra `http://localhost:8411`.

## Publicar

1. Troque todos os `[PREENCHER...]`. Para achar todos: `grep -rn "PREENCHER" .`
2. Suba a pasta no Netlify ou no Cloudflare Pages, sem etapa de build. O `_headers` já vem configurado.
3. Ligue o domínio e o HTTPS. O HSTS no `_headers` só deve ir ao ar com o HTTPS funcionando.
4. No Google Search Console, envie o `sitemap.xml`. No Perfil da Empresa no Google, troque o link do Instagram pelo endereço do site.

## Manutenção

- Renove o domínio todo ano.
- Para trocar fotos, use WebP sem metadados, com dois tamanhos, como as atuais.
- Quando chegarem avaliações novas no Google, atualize os trechos em `index.html`. Use só textos reais, com primeiro nome e inicial do sobrenome.
- Se entrar formulário, Analytics ou Pixel, atualize a política de privacidade antes. Analytics e Pixel também exigem um banner de consentimento.
