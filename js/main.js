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
        'btn-career': 'Kariyer sistemi Aşama 5\'te eklenecek.',
        'btn-map': 'Türkiye haritası aktif. Oyuna girip sol taraftaki Navigasyon panelinden şehir seçebilirsin.',
        'btn-jobs': 'Nakliye İşleri Aşama 3\'te eklenecek.',
        'btn-garage': 'Garaj sistemi Aşama 5\'te eklenecek.',
        'btn-gallery': 'Araç Galerisi Aşama 5\'te eklenecek.',
        'btn-company': 'Şirket kurma Aşama 5\'te eklenecek.',
        'btn-bank': 'Banka sistemi Aşama 5\'te eklenecek.',
        'btn-settings': 'Ayarlar Aşama 6\'da eklenecek.'
    };

    Object.keys(modalButtons).forEach(id => {
        document.getElementById(id).addEventListener('click', () => {
            modalBody.innerHTML = `<h2>${document.getElementById(id).textContent}</h2><p>${modalButtons[id]}</p>`;
            modal.style.display = 'flex';
        });
    });

    closeBtn.addEventListener('click', () => {
        modal.style.display = 'none';
    });

    window.addEventListener('click', (e) => {
        if (e.target === modal) modal.style.display = 'none';
    });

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
        if (game) game.pause();
        gameContainer.style.display = 'none';
        menu.style.display = 'flex';
    });

    document.addEventListener('contextmenu', e => e.preventDefault());
});
