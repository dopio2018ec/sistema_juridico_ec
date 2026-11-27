document.addEventListener('DOMContentLoaded', function () {
    function limpiarTextarea(textareaId, btnLimpiarId, btnSinSaltosId) {
        var textarea = document.getElementById(textareaId);
        var btnLimpiar = document.getElementById(btnLimpiarId);
        var btnSinSaltos = document.getElementById(btnSinSaltosId);

        if (!textarea) {
            return;
        }

        if (btnLimpiar) {
            btnLimpiar.addEventListener('click', function () {
                var texto = textarea.value
                    .replace(/[ \t]+/g, ' ')
                    .replace(/[ \t]*\n[ \t]*/g, '\n')
                    .replace(/\n{3,}/g, '\n\n')
                    .replace(/[^\S\n]+/g, ' ')
                    .trim();
                textarea.value = texto;
            });
        }

        if (btnSinSaltos) {
            btnSinSaltos.addEventListener('click', function () {
                var texto = textarea.value
                    .replace(/[\r\n]+[ \t]*/g, ' ')
                    .replace(/[ \t]+/g, ' ')
                    .replace(/  +/g, ' ')
                    .trim();
                textarea.value = texto;
            });
        }
    }

    limpiarTextarea('textareaContenido', 'btnLimpiarContenido', 'btnColapsoSaltos');
    limpiarTextarea('contenido', 'btnLimpiarContenido', 'btnColapsoSaltos');

    var modalVerContenido = document.getElementById('modalVerContenido');
    document.querySelectorAll('.btnVerContenido').forEach(function (btn) {
        btn.addEventListener('click', function (e) {
            e.preventDefault();
            var titulo = this.getAttribute('data-titulo');
            var contenido = this.getAttribute('data-contenido');

            document.getElementById('modalTitulo').textContent = titulo;
            document.getElementById('modalContenido').textContent = contenido;

            new bootstrap.Modal(modalVerContenido).show();
        });
    });

    var speechManager = {
        currentBtn: null,
        vocesCache: [],

        cargarVoces: function () {
            speechManager.vocesCache = window.speechSynthesis.getVoices();
        },

        obtenerVozEspanol: function () {
            var voces = speechManager.vocesCache.length ? speechManager.vocesCache : window.speechSynthesis.getVoices();
            if (!voces.length) {
                return null;
            }

            var preferidas = ['es-ES', 'es-US', 'es-MX', 'es-419'];
            for (var i = 0; i < preferidas.length; i++) {
                var encontrada = voces.find(function (v) { return v.lang === preferidas[i]; });
                if (encontrada) {
                    return encontrada;
                }
            }

            var generica = voces.find(function (v) { return v.lang.indexOf('es') === 0; });
            return generica || null;
        },

        iniciarLectura: function (contenido, btn) {
            if (!('speechSynthesis' in window)) {
                alert('Tu navegador no soporta lectura en voz alta');
                return;
            }

            speechManager.detenerLectura();

            var utterance = new SpeechSynthesisUtterance(contenido);
            utterance.lang = 'es-ES';
            utterance.rate = 1;

            var voz = speechManager.obtenerVozEspanol();
            if (voz) {
                utterance.voice = voz;
                utterance.lang = voz.lang;
            } else {
                alert('No se encontro una voz en español en este navegador. La lectura puede sonar en otro idioma.\n\nEn Firefox/Windows: instala el paquete de voz en español desde Configuracion > Hora e idioma > Idioma y region.');
            }

            utterance.onstart = function () {
                btn.classList.remove('btn-outline-warning');
                btn.classList.add('btn-warning');
                speechManager.currentBtn = btn;
                speechManager.mostrarControles();
            };

            utterance.onend = function () {
                speechManager.limpiarControles();
            };

            window.speechSynthesis.speak(utterance);
        },

        pausarLectura: function () {
            if (window.speechSynthesis.speaking) {
                window.speechSynthesis.pause();
            }
        },

        reanudarLectura: function () {
            if (window.speechSynthesis.paused) {
                window.speechSynthesis.resume();
            }
        },

        detenerLectura: function () {
            window.speechSynthesis.cancel();
            speechManager.limpiarControles();
        },

        mostrarControles: function () {
            var controles = document.getElementById('lecturaControles');
            if (!controles) {
                controles = document.createElement('div');
                controles.id = 'lecturaControles';
                controles.className = 'position-fixed bottom-0 start-50 translate-middle-x p-3 bg-dark text-white rounded mb-3';
                controles.style.zIndex = '9999';
                document.body.appendChild(controles);
            }

            controles.innerHTML = '';

            var span = document.createElement('span');
            span.textContent = 'Leyendo...';
            span.className = 'me-2';

            var btnPausar = document.createElement('button');
            btnPausar.className = 'btn btn-sm btn-light me-2';
            btnPausar.innerHTML = '<i class="bi bi-pause-fill"></i> Pausar';

            var btnReanudar = document.createElement('button');
            btnReanudar.className = 'btn btn-sm btn-light me-2';
            btnReanudar.innerHTML = '<i class="bi bi-play-fill"></i> Reanudar';
            btnReanudar.style.display = 'none';

            var btnDetener = document.createElement('button');
            btnDetener.className = 'btn btn-sm btn-danger';
            btnDetener.innerHTML = '<i class="bi bi-stop-fill"></i> Detener';

            btnPausar.addEventListener('click', function () {
                speechManager.pausarLectura();
                btnPausar.style.display = 'none';
                btnReanudar.style.display = 'inline-block';
            });

            btnReanudar.addEventListener('click', function () {
                speechManager.reanudarLectura();
                btnReanudar.style.display = 'none';
                btnPausar.style.display = 'inline-block';
            });

            btnDetener.addEventListener('click', function () {
                speechManager.detenerLectura();
            });

            var wrapper = document.createElement('div');
            wrapper.className = 'd-flex gap-2 align-items-center';
            wrapper.appendChild(span);
            wrapper.appendChild(btnPausar);
            wrapper.appendChild(btnReanudar);
            wrapper.appendChild(btnDetener);
            controles.appendChild(wrapper);
        },

        limpiarControles: function () {
            var controles = document.getElementById('lecturaControles');
            if (controles) {
                controles.remove();
            }
            if (speechManager.currentBtn) {
                speechManager.currentBtn.classList.remove('btn-warning');
                speechManager.currentBtn.classList.add('btn-outline-warning');
                speechManager.currentBtn = null;
            }
        }
    };

    if ('speechSynthesis' in window) {
        speechManager.cargarVoces();
        window.speechSynthesis.addEventListener('voiceschanged', function () {
            speechManager.cargarVoces();
        });
    }

    document.querySelectorAll('.btnLeerContenido').forEach(function (btn) {
        btn.addEventListener('click', function (e) {
            e.preventDefault();
            var contenido = this.getAttribute('data-contenido');
            speechManager.iniciarLectura(contenido, this);
        });
    });
});
