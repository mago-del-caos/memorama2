// ===== DATOS DEL JUEGO =====
const cartasMusicales = [
    { id: 1, simbolo: '🎹', nombre: 'Piano' },
    { id: 2, simbolo: '🎸', nombre: 'Guitarra' },
    { id: 3, simbolo: '🥁', nombre: 'Tambor' },
    { id: 4, simbolo: '🎺', nombre: 'Trompeta' },
    { id: 5, simbolo: '🎻', nombre: 'Violín' },
    { id: 6, simbolo: '🎵', nombre: 'Nota Musical' },
    { id: 7, simbolo: '🎼', nombre: 'Partitura' },
    { id: 8, simbolo: '🪘', nombre: 'Conga' },
    { id: 9, simbolo: '🎤', nombre: 'Micrófono' },
    { id: 10, simbolo: '🔔', nombre: 'Campana' },
    { id: 11, simbolo: '🪈', nombre: 'Flauta' },
    { id: 12, simbolo: '🎷', nombre: 'Saxofón' },
];

// ===== ESTADO DEL JUEGO =====
let estado = {
    cartas: [],
    cartaVolteada: null,
    paresEncontrados: 0,
    totalPares: 8,
    movimientos: 0,
    bloqueado: false,
    tiempoInicio: null,
    intervaloTiempo: null,
    segundos: 0
};

// ===== FUNCIONES DEL JUEGO =====

function iniciarJuego(numPares) {
    estado.totalPares = numPares;
    estado.paresEncontrados = 0;
    estado.movimientos = 0;
    estado.cartaVolteada = null;
    estado.bloqueado = false;
    estado.segundos = 0;

    // Seleccionar cartas aleatorias
    const cartasSeleccionadas = mezclarArray([...cartasMusicales]).slice(0, numPares);
    
    // Crear pares
    let paresCartas = [];
    cartasSeleccionadas.forEach(carta => {
        paresCartas.push({ ...carta, uid: carta.id + 'a' });
        paresCartas.push({ ...carta, uid: carta.id + 'b' });
    });

    estado.cartas = mezclarArray(paresCartas);

    // Actualizar UI
    document.getElementById('movimientos').textContent = '0';
    document.getElementById('pares').textContent = `0/${numPares}`;
    document.getElementById('tiempo').textContent = '0:00';

    // Mostrar pantalla de juego
    document.getElementById('pantalla-inicio').classList.add('oculto');
    document.getElementById('pantalla-juego').classList.remove('oculto');
    document.getElementById('pantalla-victoria').classList.add('oculto');

    // Generar tablero
    generarTablero();

    // Iniciar temporizador
    iniciarTemporizador();
}

function generarTablero() {
    const tablero = document.getElementById('tablero');
    tablero.innerHTML = '';

    // Ajustar columnas según cantidad de cartas
    const totalCartas = estado.cartas.length;
    if (totalCartas <= 12) {
        tablero.style.gridTemplateColumns = 'repeat(4, 1fr)';
    } else {
        tablero.style.gridTemplateColumns = 'repeat(4, 1fr)';
    }

    estado.cartas.forEach((carta, index) => {
        const cartaElemento = document.createElement('div');
        cartaElemento.classList.add('carta', 'aparecer');
        cartaElemento.style.animationDelay = `${index * 0.05}s`;
        cartaElemento.dataset.id = carta.id;
        cartaElemento.dataset.uid = carta.uid;

        cartaElemento.innerHTML = `
            <div class="carta-cara carta-frente"></div>
            <div class="carta-cara carta-atras">
                <span class="carta-simbolo">${carta.simbolo}</span>
                <span class="carta-nombre">${carta.nombre}</span>
            </div>
        `;

        cartaElemento.addEventListener('click', () => voltearCarta(cartaElemento));
        tablero.appendChild(cartaElemento);
    });
}

function voltearCarta(carta) {
    // Validaciones
    if (estado.bloqueado) return;
    if (carta.classList.contains('volteada')) return;
    if (carta.classList.contains('coincidencia')) return;
    if (estado.cartaVolteada && estado.cartaVolteada.dataset.uid === carta.dataset.uid) return;

    // Voltear carta
    carta.classList.add('volteada');
    reproducirSonidoFlip();

    if (!estado.cartaVolteada) {
        // Primera carta
        estado.cartaVolteada = carta;
    } else {
        // Segunda carta - verificar coincidencia
        estado.bloqueado = true;
        estado.movimientos++;
        document.getElementById('movimientos').textContent = estado.movimientos;

        const primeraCarta = estado.cartaVolteada;
        const segundaCarta = carta;

        if (primeraCarta.dataset.id === segundaCarta.dataset.id) {
            // ¡Coincidencia!
            manejarCoincidencia(primeraCarta, segundaCarta);
        } else {
            // No coinciden
            manejarNoCoincidencia(primeraCarta, segundaCarta);
        }
    }
}

function manejarCoincidencia(carta1, carta2) {
    setTimeout(() => {
        carta1.classList.add('coincidencia');
        carta2.classList.add('coincidencia');
        
        estado.paresEncontrados++;
        document.getElementById('pares').textContent = `${estado.paresEncontrados}/${estado.totalPares}`;

        // Crear partículas de celebración
        crearParticulas(carta1);
        crearParticulas(carta2);

        estado.cartaVolteada = null;
        estado.bloqueado = false;

        // Verificar victoria
        if (estado.paresEncontrados === estado.totalPares) {
            setTimeout(mostrarVictoria, 800);
        }
    }, 400);
}

function manejarNoCoincidencia(carta1, carta2) {
    setTimeout(() => {
        carta1.classList.add('no-coincidencia');
        carta2.classList.add('no-coincidencia');

        setTimeout(() => {
            carta1.classList.remove('volteada', 'no-coincidencia');
            carta2.classList.remove('volteada', 'no-coincidencia');
            estado.cartaVolteada = null;
            estado.bloqueado = false;
        }, 600);
    }, 800);
}

function iniciarTemporizador() {
    if (estado.intervaloTiempo) {
        clearInterval(estado.intervaloTiempo);
    }
    estado.segundos = 0;
    estado.intervaloTiempo = setInterval(() => {
        estado.segundos++;
        const minutos = Math.floor(estado.segundos / 60);
        const segs = estado.segundos % 60;
        document.getElementById('tiempo').textContent = 
            `${minutos}:${segs.toString().padStart(2, '0')}`;
    }, 1000);
}

function mostrarVictoria() {
    clearInterval(estado.intervaloTiempo);

    const minutos = Math.floor(estado.segundos / 60);
    const segs = estado.segundos % 60;
    const tiempoFormateado = `${minutos}:${segs.toString().padStart(2, '0')}`;

    document.getElementById('movimientos-final').textContent = estado.movimientos;
    document.getElementById('tiempo-final').textContent = tiempoFormateado;

    document.getElementById('pantalla-victoria').classList.remove('oculto');

    // Lanzar confetti
    lanzarConfetti();
}

function reiniciarJuego() {
    clearInterval(estado.intervaloTiempo);
    iniciarJuego(estado.totalPares);
}

function volverInicio() {
    clearInterval(estado.intervaloTiempo);
    document.getElementById('pantalla-juego').classList.add('oculto');
    document.getElementById('pantalla-victoria').classList.add('oculto');
    document.getElementById('pantalla-inicio').classList.remove('oculto');
}

// ===== UTILIDADES =====

function mezclarArray(array) {
    const arr = [...array];
    for (let i = arr.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
}

// ===== EFECTOS VISUALES =====

function crearParticulas(elemento) {
    const rect = elemento.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;

    for (let i = 0; i < 8; i++) {
        const particula = document.createElement('div');
        particula.style.cssText = `
            position: fixed;
            left: ${centerX}px;
            top: ${centerY}px;
            width: 10px;
            height: 10px;
            border-radius: 50%;
            background: ${getRandomColor()};
            pointer-events: none;
            z-index: 9999;
            transition: all 0.8s cubic-bezier(0.25, 0.46, 0.45, 0.94);
        `;
        document.body.appendChild(particula);

        const angle = (i / 8) * Math.PI * 2;
        const distance = 60 + Math.random() * 40;
        const destX = centerX + Math.cos(angle) * distance;
        const destY = centerY + Math.sin(angle) * distance;

        requestAnimationFrame(() => {
            particula.style.left = `${destX}px`;
            particula.style.top = `${destY}px`;
            particula.style.opacity = '0';
            particula.style.transform = 'scale(0)';
        });

        setTimeout(() => particula.remove(), 800);
    }
}

function getRandomColor() {
    const colores = ['#FFD700', '#FF6584', '#6C63FF', '#43E97B', '#4facfe', '#f5576c', '#00f2fe'];
    return colores[Math.floor(Math.random() * colores.length)];
}

// ===== CONFETTI =====

function lanzarConfetti() {
    const canvas = document.getElementById('confetti-canvas');
    const ctx = canvas.getContext('2d');
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    const confettis = [];
    const colores = ['#FFD700', '#FF6584', '#6C63FF', '#43E97B', '#4facfe', '#f5576c', '#FFA500', '#00f2fe'];

    for (let i = 0; i < 150; i++) {
        confettis.push({
            x: Math.random() * canvas.width,
            y: Math.random() * canvas.height - canvas.height,
            w: Math.random() * 12 + 6,
            h: Math.random() * 8 + 4,
            color: colores[Math.floor(Math.random() * colores.length)],
            speedY: Math.random() * 3 + 2,
            speedX: Math.random() * 2 - 1,
            rotation: Math.random() * 360,
            rotationSpeed: Math.random() * 6 - 3,
            opacity: 1
        });
    }

    let frameCount = 0;
    const maxFrames = 300;

    function animarConfetti() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        frameCount++;

        confettis.forEach(conf => {
            conf.y += conf.speedY;
            conf.x += conf.speedX;
            conf.rotation += conf.rotationSpeed;

            if (frameCount > maxFrames - 60) {
                conf.opacity -= 0.016;
            }

            ctx.save();
            ctx.translate(conf.x, conf.y);
            ctx.rotate((conf.rotation * Math.PI) / 180);
            ctx.globalAlpha = Math.max(0, conf.opacity);
            ctx.fillStyle = conf.color;
            ctx.fillRect(-conf.w / 2, -conf.h / 2, conf.w, conf.h);
            ctx.restore();
        });

        if (frameCount < maxFrames) {
            requestAnimationFrame(animarConfetti);
        } else {
            ctx.clearRect(0, 0, canvas.width, canvas.height);
        }
    }

    animarConfetti();
}

// ===== SONIDOS (Web Audio API) =====

function reproducirSonidoFlip() {
    try {
        const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
        const oscillator = audioCtx.createOscillator();
        const gainNode = audioCtx.createGain();

        oscillator.connect(gainNode);
        gainNode.connect(audioCtx.destination);

        oscillator.frequency.setValueAtTime(800, audioCtx.currentTime);
        oscillator.frequency.exponentialRampToValueAtTime(600, audioCtx.currentTime + 0.1);
        
        gainNode.gain.setValueAtTime(0.1, audioCtx.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.1);

        oscillator.start(audioCtx.currentTime);
        oscillator.stop(audioCtx.currentTime + 0.1);
    } catch (e) {
        // Audio no soportado, continuar sin sonido
    }
}

// ===== EVENTOS GLOBALES =====

window.addEventListener('resize', () => {
    const canvas = document.getElementById('confetti-canvas');
    if (canvas) {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
    }
});

// Prevenir doble tap zoom en móvil
document.addEventListener('touchend', (e) => {
    if (e.target.closest('.carta')) {
        e.preventDefault();
    }
}, { passive: false });
