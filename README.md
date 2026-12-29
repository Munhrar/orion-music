# Orion Music

Player de música leve (v1.0.0) para **Windows, Mac, Linux e Android (APK)**,
com o mesmo ícone do Orion Email.

![Orion Music](build/icon.png)

## Como funciona
- `app/index.html` — o player inteiro (HTML/CSS/JS, sem dependências):
  biblioteca offline (IndexedDB), capas automáticas (ID3 + capa gerada),
  playlists, favoritos, busca, letras sincronizadas (LRCLIB/.lrc),
  equalizador de 5 bandas, karaokê, crossfade, normalizar volume,
  velocidade, rádio, podcasts RSS + download offline, tema escuro/claro,
  mini player (Picture-in-Picture), atalhos, temporizador, despertador,
  converter/cortar WAV, sincronização PC/celular por arquivo, Freya
  recomendando pelo gosto (heurística local + Ollama opcional) e
  **"Estou ouvindo agora"** (foto do usuário + música, compartilhar em
  qualquer rede social).
- `electron/` + `package.json` — instaladores desktop (electron-builder):
  Windows NSIS `.exe`, Mac `.dmg`, Linux `.AppImage`/`.deb`.
- `capacitor.config.json` + `android-res/` — APK Android (Capacitor),
  ícone Orion em todos os tamanhos.
- `.github/workflows/build-tudo.yml` — gera os 4 pacotes e publica a release.

## Integrações (honesto)
Spotify/Deezer/YouTube Music usam a **conta e as chaves do próprio usuário**
(OAuth oficial / chave de API gratuita). Sem conta/chave, essas partes não
funcionam — o Orion não inventa acesso. Prévias de 30s tocam dentro;
música completa segue as regras de cada serviço.

## Testar
`node testes/verificar.js` — sintaxe do JS e presença de cada recurso.
