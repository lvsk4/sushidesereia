# Portfólio Lucas Mariano · @sushidesereia

Site estático, sem banco de dados e sem senha exposta: tudo fica no seu GitHub.
Os textos e trabalhos ficam em dois arquivos, que você edita pelo Pages CMS:

- `data/trabalhos.json`: a lista de trabalhos (título, ano, função, YouTube, imagens).
- `data/site.json`: bio, fotos, contatos, telefone, letreiro, carrosséis, GIFs do mouse.
- `data/curriculo.json`: as entradas do currículo dinâmico (página `curriculo.html`).

## 1. Publicar no GitHub Pages

1. Crie uma conta em github.com (o ideal é o usuário `sushidesereia`).
2. Crie um repositório público chamado `sushidesereia.github.io`.
   Se o usuário for outro, use `SEUUSUARIO.github.io`.
3. No repositório, clique em **Add file → Upload files** e arraste o conteúdo desta pasta:
   `index.html`, `assets/`, `data/`, `media/`.
4. Os arquivos que começam com ponto às vezes somem no upload pelo Mac.
   Confira se `.pages.yml` e `.nojekyll` subiram. Se não, crie cada um em
   **Add file → Create new file** e cole o conteúdo.
5. Vá em **Settings → Pages**. Em *Source*, escolha **Deploy from a branch**,
   branch `main`, pasta `/ (root)`, e salve.
6. Em um ou dois minutos o site abre em `https://sushidesereia.github.io`.

## 2. Login e painel próprio (site/admin)

No rodapé do site há um link discreto **login ▸**. Ele abre `seusite/admin/`, o painel de edição.

1. Crie uma chave de acesso no GitHub (o passo a passo está na própria tela de login, em
   "como criar a chave de acesso?"). Use um *fine-grained token* só para o repositório do site,
   com permissão **Contents: Read and write**.
2. Entre com usuário, repositório e chave. Marque "lembrar neste computador" só no seu computador.
3. Abas do painel:
   - **trabalhos**: criar, editar, duplicar, excluir e reordenar. Escolha a seção (trabalhos,
     galeria de arte ou laboratório), a visibilidade (destaque, lista ou arquivo), áreas livres,
     prêmios, vídeos e imagens.
   - **blocos do trabalho**: dentro de cada trabalho dá para empilhar blocos de texto, galeria,
     vídeo (YouTube, Vimeo ou .mp4), objeto 3D (.glb exportado do Blender), ficha técnica,
     citação e link. Envie fotos, .glb e vídeos curtos na aba imagens e use o caminho no bloco.
   - **perfil e textos**: bio, telefone, e-mail, redes, letreiro, carrosséis, mensagens de erro,
     GIFs do mouse e layout inicial dos trabalhos.
   - **currículo**: tabela com todas as entradas do currículo dinâmico.
   - **imagens**: envie fotos (são reduzidas para 1800 px) e copie o caminho delas.
4. Clique em **salvar no site**. Em cerca de 1 minuto o GitHub Pages publica a mudança.

A chave nunca vai para o repositório: fica só no navegador de quem entrou. Se perder ou vazar,
apague a chave no GitHub e crie outra.

### Editor de projetos (v7)
Em cada trabalho, a barra **+ ADICIONAR** cria blocos de texto, imagem, vídeo, áudio, arquivo, 3D, ficha, citação ou link.
- **Vídeo**: cole o link do YouTube, Vimeo ou um .mp4 — a prévia aparece na hora.
- **Áudio**: cole o link do SoundCloud ou Spotify (faixa, álbum, playlist) ou envie um .mp3.
- **Imagem**: arraste fotos para dentro do bloco (ou clique para escolher). Antes de enviar abre o recorte: original, quadrada 1:1, vertical 4:5 ou wide 16:9, com zoom. As imagens enviadas viram a galeria do projeto e também passam no card quando o mouse desliza por cima.
- **Arquivo**: arraste um PDF ou outro arquivo (até ~25 MB) e ele vira um botão de download.
- Os campos de imagem (capa, imagem do hover) também aceitam arrastar e soltar com recorte.
Depois de enviar, clique em **salvar no site** para publicar.

## 3. Editar com o Pages CMS (alternativa)

1. Entre em **app.pagescms.org** e clique em *Sign in with GitHub*.
2. Autorize o acesso ao repositório do portfólio.
3. Vão aparecer duas seções: **Trabalhos** e **Perfil e textos**.
4. Para um trabalho novo, abra *Trabalhos*, clique em adicionar e preencha os campos.
   - **Visibilidade**: *Destaque* vai para os blocos grandes do topo; *Lista* entra na lista
     principal; *Arquivo* fica escondido atrás do botão "abrir arquivo".
   - **Seção**: *Trabalhos* (2019 para cá) ou *Origem* (artes visuais).
   - **Áreas**: escreva uma por linha. Pode criar áreas novas quando quiser (ex.: "Figurino");
     cada área nova vira um filtro e uma etiqueta automaticamente.
   - **Prêmios**: um por linha. O trabalho ganha a estrela e entra no filtro "★ Premiados".
   - **Vídeos**: um trabalho pode ter vários vídeos (ex.: clipe + making of). Cole o link normal
     do YouTube; a janela do trabalho mostra um botão para cada vídeo.
   - **Imagem de capa**: se ficar vazia, o site usa a miniatura do primeiro vídeo do YouTube.
     Sem vídeo, aparece um pôster "SEM SINAL" com o título.
   - **Imagem ao passar o mouse**: entra com efeito glitch no hover.
5. Clique em **Save**. O Pages CMS salva direto no GitHub e o site se atualiza sozinho.

## 4. GIFs do GifCities no rastro do mouse

Hoje o rastro usa estrelinhas, bolhas e um peixinho em pixel que persegue o cursor.
Em *Perfil e textos* você também troca as imagens dos três carrosséis (abertura, Origem e encerramento), as áreas do letreiro,
os links de redes e as mensagens de erro que aparecem na tela.
Para trocar por GIFs da web antiga:

1. Abra **gifcities.org** e busque, por exemplo, *sparkle*, *fish*, *mermaid*, *star*.
2. Clique com o botão direito no GIF e copie o endereço da imagem.
3. No Pages CMS, em *Perfil e textos → GIFs do rastro do mouse*, cole um link por linha.

## 5. Domínio próprio

1. Compre o domínio (Registro.br para `.com.br`, ou outro registrador).
2. No GitHub, em **Settings → Pages → Custom domain**, digite o domínio e salve.
3. No painel do registrador, crie os registros DNS:
   - Quatro registros **A** para o domínio raiz:
     `185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153`
   - Um **CNAME** para `www` apontando para `sushidesereia.github.io`
4. Depois que o DNS propagar, marque **Enforce HTTPS** na mesma tela.

## 6. Segurança

- Ative a verificação em duas etapas na conta do GitHub (Settings → Password and authentication).
- Só quem tem acesso ao repositório consegue editar. Não adicione colaboradores que você não conhece.
- O site não guarda dados de visitantes. O contador do rodapé só conta as visitas no próprio navegador de quem abre.
- O e-mail aparece no rodapé. Se preferir outro e-mail de contato, troque em *Perfil e textos*.

## 7. Testar no computador

Abrir o `index.html` com dois cliques não carrega os dados.
Na pasta do site, rode `python3 -m http.server` e abra `http://localhost:8000`.

## Créditos

- Fotos da bio: Jefferson Carvalho (@jeffersoncarvalhoworld).
- Fotos de performance: Ana Cláudia Leão.
- Imagens do laboratório: geradas por @sushidesereia.

## Segredos (easter eggs)

Para você testar: código Konami (↑ ↑ ↓ ↓ ← → ← → B A), digitar "sereia", clicar no ● REC da abertura,
clicar em "sempre em construção", clicar nos adesivos espalhados, clicar 5 vezes rápido no logotipo do rodapé,
e digitar "frase" (ou clicar num desenho ASCII flutuante) para abrir um cartão do Frase Defeito.
As frases e desenhos ficam em `assets/frases.js`.
