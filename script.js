/* ==========================================================================
   CONFIGURAÇÕES E ELEMENTOS (Lord Fit Player Premium)
   ========================================================================== */
const API_URL = "http://localhost:3000"; // Endereço do seu servidor Node.js

const audio = document.getElementById("audio");
const title = document.getElementById("title");
const artistName = document.getElementById("artist-name");
const playlist = document.getElementById("playlist");
const cover = document.getElementById("cover");
const playerCard = document.getElementById("playerCard");

const playBtn = document.getElementById("play");
const prevBtn = document.getElementById("prev");
const nextBtn = document.getElementById("next");
const shuffleBtn = document.getElementById("shuffle");
const repeatBtn = document.getElementById("repeat");

const progress = document.getElementById("progress");
const progressContainer = document.getElementById("progress-container");
const currentTimeEl = document.getElementById("current-time");
const durationEl = document.getElementById("duration");

const youtubeLink = document.getElementById("youtubeLink");
const playYoutubeBtn = document.getElementById("playYoutube");
const youtubeFrame = document.getElementById("youtubeFrame");
const queueStatus = document.getElementById("queue-status");

/* ESTADO DO SISTEMA */
let musicas = [];
let index = 0;
let isShuffle = false;
let isRepeat = false;
let nextYoutubeId = null;

/* ==========================================================================
   1. ANIMAÇÃO DE ENTRADA (SPLASH SCREEN)
   ========================================================================== */
window.addEventListener('load', () => {
    const splash = document.getElementById('splash-screen');
    if (splash) {
        // Aguarda 2.8s (tempo da animação da logo) e faz o fade-out
        setTimeout(() => {
            splash.classList.add('fade-out');
            // Remove do DOM após 1s de transição para libertar recursos
            setTimeout(() => splash.remove(), 1000);
        }, 2800);
    }
});

/* ==========================================================================
   2. MOTOR DE ÁUDIO & BIBLIOTECA (MP3, WAV, OGG, M4A)
   ========================================================================== */
async function carregarMusicas() {
    try {
        const res = await fetch(`${API_URL}/musicas`);
        if (!res.ok) throw new Error("Servidor Offline");
        
        musicas = await res.json();
        
        if (musicas.length > 0) {
            renderizarPlaylist();
            prepararMusica(0);
        } else {
            playlist.innerHTML = "<li>Nenhuma música (.mp3, .m4a) encontrada.</li>";
        }
    } catch (err) {
        console.error("Erro KN TECH:", err);
        playlist.innerHTML = "<li>Erro ao conectar com o servidor Node.js</li>";
    }
}

function renderizarPlaylist() {
    playlist.innerHTML = "";
    musicas.forEach((musica, i) => {
        const li = document.createElement("li");
        // Remove a extensão para mostrar apenas o nome
        const nomeLimpo = musica.replace(/\.[^/.]+$/, "");
        li.innerHTML = `<i class="fas fa-music"></i> ${nomeLimpo}`;
        
        li.onclick = () => {
            index = i;
            limparYoutube();
            tocarMusica();
        };
        playlist.appendChild(li);
    });
}

function prepararMusica(idx) {
    const nomeMusica = musicas[idx];
    const urlMusica = `${API_URL}/musica/${encodeURIComponent(nomeMusica)}`;
    
    audio.src = urlMusica;
    title.innerText = nomeMusica.replace(/\.[^/.]+$/, "");
    artistName.innerText = "Biblioteca Local";
    
    // Reinicia barra e carrega a capa (metadados)
    progress.style.width = "0%";
    carregarCapa(urlMusica);
    atualizarDestaquePlaylist();
}

function tocarMusica() {
    prepararMusica(index);
    audio.play().catch(e => console.log("Aguardando interação do utilizador."));
    atualizarInterface(true);
}

function atualizarInterface(tocando) {
    // Muda ícone do botão
    playBtn.innerHTML = tocando ? '<i class="fas fa-pause"></i>' : '<i class="fas fa-play"></i>';
    
    // ATIVA/DESATIVA O EFEITO PULSAR VERDE ATRÁS DA CAPA
    if (tocando) {
        playerCard.classList.add("playing");
    } else {
        playerCard.classList.remove("playing");
    }
}

function atualizarDestaquePlaylist() {
    const itens = playlist.querySelectorAll("li");
    itens.forEach((li, i) => {
        li.style.color = (i === index) ? "var(--primary)" : "var(--text-dim)";
        li.style.borderLeft = (i === index) ? "3px solid var(--primary)" : "3px solid transparent";
    });
}

/* ==========================================================================
   3. CONTROLOS DE REPRODUÇÃO
   ========================================================================== */
playBtn.addEventListener("click", () => {
    if (audio.paused) {
        audio.play();
        atualizarInterface(true);
    } else {
        audio.pause();
        atualizarInterface(false);
    }
});

nextBtn.addEventListener("click", () => {
    limparYoutube();
    if (isShuffle) {
        index = Math.floor(Math.random() * musicas.length);
    } else {
        index = (index + 1) % musicas.length;
    }
    tocarMusica();
});

prevBtn.addEventListener("click", () => {
    limparYoutube();
    index = (index - 1 + musicas.length) % musicas.length;
    tocarMusica();
});

shuffleBtn.addEventListener("click", () => {
    isShuffle = !isShuffle;
    shuffleBtn.classList.toggle("active", isShuffle);
});

repeatBtn.addEventListener("click", () => {
    isRepeat = !isRepeat;
    repeatBtn.classList.toggle("active", isRepeat);
});

/* ==========================================================================
   4. PROGRESSO, TEMPO E VOLUME
   ========================================================================== */
audio.addEventListener("timeupdate", () => {
    if (!isNaN(audio.duration)) {
        const pct = (audio.currentTime / audio.duration) * 100;
        progress.style.width = `${pct}%`;
        
        currentTimeEl.innerText = formatarTempo(audio.currentTime);
        durationEl.innerText = formatarTempo(audio.duration);
    }
});

function formatarTempo(s) {
    const min = Math.floor(s / 60);
    const seg = Math.floor(s % 60);
    return `${min}:${seg < 10 ? '0' + seg : seg}`;
}

progressContainer.addEventListener("click", (e) => {
    const largura = progressContainer.clientWidth;
    const cliqueX = e.offsetX;
    audio.currentTime = (cliqueX / largura) * audio.duration;
});

audio.addEventListener("ended", () => {
    if (isRepeat) {
        tocarMusica();
    } else if (nextYoutubeId) {
        ativarYoutube(nextYoutubeId);
        nextYoutubeId = null;
    } else {
        nextBtn.click();
    }
});

// Controlo de Volume
document.getElementById("volume").addEventListener("input", (e) => {
    audio.volume = e.target.value;
});

/* ==========================================================================
   5. YOUTUBE & CAPAS (METADADOS)
   ========================================================================== */
function carregarCapa(url) {
    if (typeof jsmediatags !== 'undefined') {
        jsmediatags.read(url, {
            onSuccess: function(tag) {
                const pic = tag.tags.picture;
                if (pic) {
                    let base64 = "";
                    for (let i = 0; i < pic.data.length; i++) base64 += String.fromCharCode(pic.data[i]);
                    cover.src = `data:${pic.format};base64,${btoa(base64)}`;
                } else {
                    cover.src = "default-cover.png";
                }
            },
            onError: () => cover.src = "default-cover.png"
        });
    }
}

playYoutubeBtn.addEventListener("click", () => {
    const url = youtubeLink.value;
    let id = "";
    if (url.includes("v=")) id = url.split("v=")[1].split("&")[0];
    else if (url.includes("youtu.be/")) id = url.split("youtu.be/")[1];

    if (id) {
        nextYoutubeId = id;
        queueStatus.innerHTML = `<i class="fas fa-clock"></i> Próxima: YouTube Vídeo`;
        youtubeLink.value = "";
    }
});

function ativarYoutube(id) {
    audio.pause();
    atualizarInterface(false);
    youtubeFrame.src = `https://www.youtube.com/embed/${id}?autoplay=1`;
    title.innerText = "YouTube Stream";
    artistName.innerText = "Fonte Externa";
    cover.src = "default-cover.png";
}

function limparYoutube() {
    youtubeFrame.src = "";
    queueStatus.innerText = "Aguardando link...";
}

// Inicializa a biblioteca ao abrir
carregarMusicas();