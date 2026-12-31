// Verificação do Orion Music: sintaxe, IDs e presença de cada recurso pedido.
const fs = require('fs');
const path = require('path');
const raiz = path.join(__dirname, '..');
const html = fs.readFileSync(path.join(raiz, 'app', 'index.html'), 'utf8');
let falhas = 0;
const ok = (cond, nome) => { console.log((cond ? 'OK  ' : 'FALHA ') + nome); if (!cond) falhas++; };

// 1. Sintaxe do JavaScript
const m = html.match(/<script>([\s\S]*)<\/script>/);
ok(!!m, 'script encontrado');
try { new Function(m[1]); ok(true, 'sintaxe JS válida'); }
catch (e) { ok(false, 'sintaxe JS: ' + e.message); }

// 2. Todo $('id') usado existe no HTML
const idsUsados = [...new Set([...m[1].matchAll(/\$\('([a-z0-9-]+)'\)/g)].map(x => x[1]))];
const faltando = idsUsados.filter(id => !html.includes('id="' + id + '"'));
ok(faltando.length === 0, 'IDs referenciados existem' + (faltando.length ? ' (faltam: ' + faltando.join(',') + ')' : ' (' + idsUsados.length + ' ids)'));

// 3. Recursos pedidos pelo Daniel
const recursos = {
  'biblioteca com capas': 'lista-biblioteca', 'playlists': 'btn-nova-playlist',
  'favoritos': 'lista-favoritos', 'busca': 'id="busca"',
  'letras sincronizadas': 'sincronizarLetra', 'equalizador': 'modalEQ',
  'aleatório': 'btn-aleatorio', 'repetir': 'btn-repetir', 'fila': 'lista-fila',
  'histórico': 'lista-historico', 'mais tocadas': 'lista-mais',
  'rádio online': 'btn-add-radio', 'podcasts': 'carregarPodcast',
  'offline (IndexedDB)': 'indexedDB', 'importar pasta': 'webkitdirectory',
  'tema escuro/claro': 'btn-tema', 'mini player': 'documentPictureInPicture',
  'atalhos de teclado': "e.code==='Space'", 'temporizador': 'sel-dormir',
  'crossfade': 'num-crossfade', 'velocidade': 'sel-velocidade',
  'normalizar volume': 'chk-normalizar', 'editar informações': 'modalEditar',
  'capa automática': 'capaGerada', 'sincronizar PC/celular': 'btn-exportar-sync',
  'Freya recomenda': 'recomendarFreya', 'karaokê': 'aplicarKaraoke',
  'Freya na nuvem (módulo)': '<script src="freya-nuvem-music.js"></script>',
  'Freya na nuvem (interruptor)': 'chk-freya-nuvem',
  'Freya na nuvem (playlist por clima)': 'btn-freya-playlist-clima',
  'Freya na nuvem (explicar)': 'btn-freya-explicar',
  'Freya na nuvem (rádio por clima)': 'btn-freya-radio-clima',
  'Freya na nuvem (aviso de privacidade)': 'freya-privacidade',
  'converter/cortar': 'bufferParaWav', 'despertador': 'btn-despertador',
  'compartilhar': 'navigator.share', 'estou ouvindo agora': 'gerarImagemOuvindo',
  'foto do usuário': 'btn-foto-usuario', 'Spotify (conta do usuário)': 'accounts.spotify.com',
  'Deezer': 'api.deezer.com', 'YouTube': 'googleapis.com/youtube',
  'título só Orion Music': '<h1>Orion Music</h1>', 'ícone Orion': 'icones/orion-64.png',
  'avatar Freya': 'icones/freya-256.png'
};
for (const [nome, marca] of Object.entries(recursos)) ok(html.includes(marca), 'recurso: ' + nome);
ok(!html.includes('versão 1.0.0') && !html.includes('Windows, Mac, Linux e Android</div>'), 'sem versão/plataformas no título');

// 4. Arquivos de pacote
for (const f of ['package.json', 'capacitor.config.json', 'electron/main.js',
                 'build/icon.ico', 'build/icon.icns', 'build/icon.png',
                 'app/manifest.webmanifest', 'app/sw.js', 'app/freya-nuvem-music.js',
                 '.github/workflows/build-tudo.yml',
                 'android-res/mipmap-xxxhdpi/ic_launcher.png',
                 'banner.png', 'README.md', 'LICENSE'])
  ok(fs.existsSync(path.join(raiz, f)), 'arquivo: ' + f);

const pkg = JSON.parse(fs.readFileSync(path.join(raiz, 'package.json'), 'utf8'));
ok(pkg.version === '1.0.8', 'versão 1.0.8 no package.json');
ok(pkg.build.win.icon === 'build/icon.ico', 'instalador Windows com ícone Orion');
ok(pkg.build.mac.icon === 'build/icon.icns', 'Mac com ícone Orion');
const wf = fs.readFileSync(path.join(raiz, '.github/workflows/build-tudo.yml'), 'utf8');
// A descompactação no GitHub preserva o workflow antigo (macos-latest), então
// o teste aceita qualquer runner macOS — macos-14 (local) ou macos-latest (GitHub).
for (const alvo of ['windows-latest', 'ubuntu-latest', 'assembleDebug'])
  ok(wf.includes(alvo), 'workflow gera: ' + alvo);
ok(/macos-(latest|\d+)/.test(wf), 'workflow gera: macOS (macos-latest ou macos-14)');
// Correção de assinatura embutida nos scripts (não depende do workflow do GitHub)
for (const s of ['dist:win', 'dist:mac', 'dist:linux'])
  ok((pkg.scripts[s] || '').includes('CSC_IDENTITY_AUTO_DISCOVERY=false') &&
     (pkg.scripts[s] || '').includes('--publish never'), 'script sem depender do workflow: ' + s);

// 5. Catálogo de rádios por estilo/cidade (streams públicos verificados)
const radios=[...html.matchAll(/\{nome:"([^"]+)",estilo:"([^"]+)",cidade:"([^"]+)",pais:"([^"]+)",url:"(https:[^"]+)"\}/g)];
ok(radios.length>=60,'catálogo de rádios ('+radios.length+' rádios)');
for(const estilo of ['Dance','Eurodance','Trance','Techno','House & Tribal','Underground','Hits das cidades','Rock & Indie','Chill','Brasil'])
  ok(radios.some(r=>r[2]===estilo),'rádios de '+estilo+' ('+radios.filter(r=>r[2]===estilo).length+')');
for(const cidade of ['Los Angeles','Nova York','Miami','Berlim','Londres','São Paulo','Rio de Janeiro','Manaus'])
  ok(radios.some(r=>r[3]===cidade),'rádio de '+cidade);
ok(new Set(radios.map(r=>r[5])).size===radios.length,'sem stream repetido');
ok(html.includes('filtros-radio')&&html.includes('busca-radio'),'filtro e busca de rádios');
ok(!html.includes('Rádios de exemplo'),'sem rádios de exemplo');
ok(radios.every(r=>!/\.(pls|m3u|m3u8)(\?|$)/i.test(r[5])),'catálogo sem playlist .pls/.m3u (navegador não toca)');
ok(!radios.some(r=>r[5].includes('BANDFM_SPAAC')),'sem stream FLV da Band FM');
// 6. Verificação de rádios + rádios do YouTube + abas YouTube/Spotify/Deezer
for(const marca of ['verificarRadios','testarStream','btn-verificar-radios','chk-mostrar-fora',
                    'orion-music-radio-estado','statusRadio','fora do ar'])
  ok(html.includes(marca),'verificação de rádios: '+marca);
const yt=[...html.matchAll(/\{nome:"([^"]+)",estilo:"([^"]+)",canal:"([^"]+)",id:"([A-Za-z0-9_-]{11})"\}/g)];
ok(yt.length>=8,'rádios do YouTube ('+yt.length+')');
for(const canal of ['Lofi Girl','Chillhop Music','Anjunabeats'])
  ok(yt.some(r=>r[3]===canal),'rádio do YouTube: '+canal);
ok(html.includes('lista-radio-youtube')&&html.includes('lista-youtube-radios'),'rádios do YouTube na aba Rádio e na aba YouTube');
for(const aba of ['youtube','spotify','deezer'])
  ok(html.includes('data-aba-servico="'+aba+'"')&&html.includes('id="painel-'+aba+'"'),'aba em cima: '+aba);
ok(html.includes('api.deezer.com/radio'),'rádios do Deezer');

// 7. Clique na rádio toca (linha inteira) + barra controla YouTube + ícones SVG
for (const marca of ['data-ouvir-url', 'data-youtube-linha', 'youtubeAtual', 'alternarPlay',
                     'enablejsapi=1', 'comandoYoutube', 'ICONE_PLAY', 'ICONE_PAUSA',
                     "t.dataset.reserva", 'linha clicavel'])
  ok(html.includes(marca), 'clique/ícones: ' + marca);
ok(!html.includes('alt="Capa"'), 'capa sem texto "Capa" visível quando quebra');
const barra = html.slice(html.indexOf('<footer id="player">'), html.indexOf('</footer>'));
ok((barra.match(/<svg/g) || []).length >= 8, 'ícones SVG na barra do player (' + (barra.match(/<svg/g) || []).length + ')');
ok(!/[🔀⏮⏭🔁⭐🔊📸]/.test(barra), 'barra sem emoji que some/fica quebrado');

console.log(falhas ? `\n${falhas} FALHA(S)` : '\nTUDO OK');
process.exit(falhas ? 1 : 0);
