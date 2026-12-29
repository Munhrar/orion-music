<p align="center">
  <img src="banner.png" alt="Orion Music — Sua música, suas playlists, leve e offline, com a Freya recomendando pelo seu gosto" width="100%">
</p>

Player de música leve para **Windows, Mac, Linux e Android (APK)**, com o
emblema Orion — o mesmo do Orion Video Converter. Suas músicas ficam salvas
no aparelho e tocam **offline**: sem conta obrigatória, sem telemetria e sem
upload da sua biblioteca.

## Destaques

- **Biblioteca com capas** — importa pasta inteira ou arrasta e solta; capa
  automática (ID3 ou gerada) e tudo salvo no aparelho (IndexedDB).
- **Playlists, favoritos, fila, histórico e mais tocadas**, com busca rápida
  e exportação de playlist em `.m3u`.
- **Letras sincronizadas** (LRCLIB ou arquivo `.lrc`), **equalizador** de
  5 bandas com presets, **karaokê** (reduz a voz), crossfade, velocidade de
  reprodução e normalizar volume.
- **Rádio online** com 71 rádios públicas, separadas por estilo
  (Dance, Eurodance, Trance, Techno, House & Tribal, Underground, Hits das
  cidades, Rock & Indie, Chill e Brasil) e por cidade — Los Angeles, Nova
  York, Miami, Berlim, Londres, São Paulo, Rio, Manaus e mais — com filtro,
  busca e **verificação automática**: ao abrir a aba, o Orion testa cada
  rádio no seu aparelho e só mostra as que estão online e tocando (as fora
  do ar ficam escondidas, com opção de mostrar); **podcasts** por RSS, com
  download para ouvir offline.
- **Rádios do YouTube ao vivo 24h** (Lofi Girl, Chillhop, synthwave,
  Anjunabeats, Lukë John e mais) tocando dentro do Orion, sem conta, e aba
  de serviços com **YouTube, Spotify e Deezer** lado a lado — incluindo as
  rádios do Deezer (prévias de 30s sem conta).
- **"Estou ouvindo agora"** — sua foto + nome da música numa imagem pronta
  para publicar em qualquer rede social.
- **Freya recomenda** pelo seu gosto (favoritos, mais tocadas e artistas),
  com playlist automática e conversa opcional via Ollama local.
- Tema escuro/claro, mini player, atalhos de teclado (espaço, setas, N/P, M),
  temporizador para dormir, despertador musical, converter/cortar para WAV,
  editar informações e capa, e sincronizar PC/celular por arquivo.

## Como usar

### Opção 1 — instaladores (Windows, Mac, Linux e Android)

Baixe na aba **Releases** o instalador do seu sistema: `.exe` (Windows),
`.dmg` (Mac), `.AppImage`/`.deb` (Linux) ou `.apk` (Android). Sem assinatura
digital: o sistema pode avisar na primeira abertura — é esperado.

### Opção 2 — sem instalar

Abra o `app/index.html` no navegador (ou o arquivo único **Orion Music.html**
da release) e adicione suas músicas.

### Rodar pelo código

```bash
npm install
npm start          # Electron (desktop)
npm run dist:win   # instalador Windows (.exe)
npm run dist:mac   # Mac (.dmg)
npm run dist:linux # Linux (.AppImage/.deb)
```

O APK Android é gerado pelo workflow do GitHub Actions (Capacitor).

## YouTube, Spotify e Deezer

Cada serviço usa a **conta e as chaves do próprio usuário** (OAuth oficial /
chave de API gratuita criada por você). Sem conta/chave, essas partes não
funcionam — o Orion não inventa acesso e nunca pede sua senha. Prévias de
30s tocam dentro do player; música completa segue as regras de cada serviço
(no Spotify, completo exige Premium).

## Limites honestos

- Converter/cortar sai em **WAV** (sem perdas, arquivo maior).
- Sincronização PC/celular é **por arquivo exportado**, não automática em nuvem.
- O despertador só toca com o Orion Music aberto.
- Rádio, podcasts e letras dependem dos sites de origem estarem no ar.

## Requisitos

- Windows 10/11, macOS, Linux ou Android — ou só um navegador moderno
  (Brave/Chrome) para a opção sem instalar.
- Internet apenas para rádio, podcasts, letras e integrações.

## Licença

O código deste repositório é MIT (veja [LICENSE](LICENSE)).
