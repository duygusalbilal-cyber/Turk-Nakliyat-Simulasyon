import { Game } from './game.js';

let game = null;

document.addEventListener('DOMContentLoaded', () => {
    const menu = document.getElementById('main-menu');
    const gameContainer = document.getElementById('game-container');
    const btnStart = document.getElementById('btn-start');
    const btnMenu = document.getElementById('btn-menu');
    const modal = document.getElementById('modal');
    const modalBody = document.getElementById('modal-body');
    const closeBtn = document.querySelector('.close');

    const modalButtons = {
        'btn-career': 'Kariyer bilgilerin burada görünecek. (Aşama 5)',
        'btn-map': 'Harita ve navigasyon oyunda aktif. Sol panelden şehir seç.',
        'btn-jobs': 'Nakliye işleri oyunda aktif. Sol panelden iş alabilirsin.',
        'btn-garage': 'Garaj sistemi geliştiriliyor. (Aşama 5)',
        'btn-gallery': 'Araç galerisi geliştiriliyor. (Aşama 5)',
        'btn-company': 'Şirket sistemi geliştiriliyor. (Aşama 5)',
        'btn-bank': 'Banka ve kredi sistemi geliştiriliyor. (Aşama 5)',
        'btn-settings': 'Ayarlar ve kayıt sistemi aktif. Oyun otomatik kaydedilir.'
    };

    Object.keys(modalButtons).forEach(id => {
        const el = document.getElementById(id);
        if (el) el.addEventListener('click', () => {
            modalBody.innerHTML = `<h2>${el.textContent}</h2><p>${modalButtons[id]}</p>`;
            modal.style.display = 'flex';
        });
    });

    if (closeBtn) closeBtn.addEventListener('click', () => modal.style.display = 'none');
    window.addEventListener('click', (e) => { if (e.target === modal) modal.style.display = 'none'; });

    btnStart.addEventListener('click', () => {
        menu.style.display = 'none';
        gameContainer.style.display = 'block';
        if (!game) {
            game = new Game();
            game.init();
        } else {
            game.resume();
        }
    });

    btnMenu.addEventListener('click', () => {
        if (game) {
            game.pause();
            game.save();
        }
        gameContainer.style.display = 'none';
        menu.style.display = 'flex';
    });

    document.addEventListener('contextmenu', e => e.preventDefault());
});
