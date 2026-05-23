/* ═══════════════════════════════════════════════════════════════
   conecta-upload.js — Upload de imagens (drag-drop + preview)

   USO no HTML:
   <div data-conecta-upload
        data-target="seletor-do-input-de-url"
        data-folder="prefeitura"
        data-label="Foto do prefeito">
   </div>

   USO programático:
   await window.ConectaUpload.uploadFile(file, 'prefeitura');
   ═══════════════════════════════════════════════════════════════ */
(function () {
    'use strict';

    function injectCSS() {
        if (document.getElementById('conecta-upload-css')) return;
        const s = document.createElement('style');
        s.id = 'conecta-upload-css';
        s.textContent = `
        .cu-zone { border: 2px dashed #E3DFD3; border-radius: 12px; padding: 1.2rem; background: #F8F5EE; cursor: pointer; transition: .2s; position: relative; min-height: 140px; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: .5rem; text-align: center; }
        .cu-zone:hover { border-color: #0F5132; background: #E6F2EC; }
        .cu-zone.cu-drag { border-color: #0F5132; background: #E6F2EC; border-style: solid; }
        .cu-zone.cu-uploading { pointer-events: none; opacity: .7; }
        .cu-icon { font-size: 1.8rem; color: #6B7280; }
        .cu-label { font-weight: 600; color: #0B1F1A; font-size: .88rem; }
        .cu-hint { font-size: .72rem; color: #6B7280; }
        .cu-input { display: none; }
        .cu-preview { width: 100%; max-width: 280px; height: auto; max-height: 200px; border-radius: 8px; object-fit: cover; }
        .cu-preview-wrap { position: relative; display: inline-block; }
        .cu-remove { position: absolute; top: -8px; right: -8px; background: #A0282E; color: #fff; border: none; width: 28px; height: 28px; border-radius: 50%; cursor: pointer; font-weight: 700; box-shadow: 0 2px 8px rgba(0,0,0,.2); font-size: .85rem; }
        .cu-progress { width: 100%; height: 4px; background: #E3DFD3; border-radius: 2px; overflow: hidden; margin-top: .5rem; }
        .cu-progress-bar { height: 100%; background: linear-gradient(90deg, #0F5132, #FFB81C); animation: cuProgress 1.2s ease-in-out infinite; }
        @keyframes cuProgress { 0% { transform: translateX(-100%); width: 30%; } 100% { transform: translateX(400%); width: 30%; } }
        .cu-error { color: #A0282E; font-size: .78rem; margin-top: .5rem; }
        .cu-success-flash { animation: cuFlash 1s ease; }
        @keyframes cuFlash { 0%, 100% { background: #F8F5EE; } 50% { background: #D1FAE5; } }
        `;
        document.head.appendChild(s);
    }

    async function uploadFile(file, folder = 'misc') {
        if (!window.criarSupabaseClient) throw new Error('config.js não carregado');
        const db = window.criarSupabaseClient();
        if (!db) throw new Error('Supabase não disponível');

        // Validações
        if (file.size > 5 * 1024 * 1024) throw new Error('Imagem maior que 5MB. Reduza antes.');
        if (!file.type.startsWith('image/')) throw new Error('Apenas imagens (JPG, PNG, WEBP).');

        // Gera nome único
        const ext = file.name.split('.').pop().toLowerCase();
        const safeFolder = folder.replace(/[^a-z0-9\-_]/gi, '');
        const fileName = `${Date.now()}-${Math.random().toString(36).slice(2,8)}.${ext}`;
        const path = `${safeFolder}/${fileName}`;

        const { data, error } = await db.storage
            .from('uploads')
            .upload(path, file, { cacheControl: '3600', upsert: false });

        if (error) throw error;

        const { data: urlData } = db.storage.from('uploads').getPublicUrl(data.path);
        return urlData.publicUrl;
    }

    function setupZone(zone) {
        if (zone.dataset.cuSetup === '1') return;
        zone.dataset.cuSetup = '1';

        const targetSel = zone.dataset.target;
        const folder = zone.dataset.folder || 'misc';
        const label = zone.dataset.label || 'Imagem';
        const target = targetSel ? document.querySelector(targetSel) : null;

        zone.classList.add('cu-zone');
        const inicial = target?.value || zone.dataset.initial || '';

        function render(url) {
            if (url) {
                zone.innerHTML = `
                    <div class="cu-preview-wrap">
                        <img class="cu-preview" src="${url}" alt="${label}">
                        <button type="button" class="cu-remove" title="Remover">×</button>
                    </div>
                    <div class="cu-hint">Clique pra trocar</div>
                    <input type="file" class="cu-input" accept="image/*">
                `;
                zone.querySelector('.cu-remove').addEventListener('click', (e) => {
                    e.stopPropagation();
                    if (target) target.value = '';
                    render(null);
                });
            } else {
                zone.innerHTML = `
                    <div class="cu-icon">📷</div>
                    <div class="cu-label">${label}</div>
                    <div class="cu-hint">Clique ou arraste uma imagem (até 5MB)</div>
                    <input type="file" class="cu-input" accept="image/*">
                `;
            }
            wireInput();
        }

        function wireInput() {
            const input = zone.querySelector('.cu-input');
            if (!input) return;
            input.addEventListener('change', (e) => {
                if (e.target.files[0]) doUpload(e.target.files[0]);
            });
        }

        zone.addEventListener('click', (e) => {
            if (e.target.closest('.cu-remove')) return;
            zone.querySelector('.cu-input')?.click();
        });

        ['dragenter','dragover'].forEach(ev => {
            zone.addEventListener(ev, e => { e.preventDefault(); zone.classList.add('cu-drag'); });
        });
        ['dragleave','drop'].forEach(ev => {
            zone.addEventListener(ev, e => { e.preventDefault(); zone.classList.remove('cu-drag'); });
        });
        zone.addEventListener('drop', e => {
            if (e.dataTransfer.files[0]) doUpload(e.dataTransfer.files[0]);
        });

        async function doUpload(file) {
            zone.classList.add('cu-uploading');
            zone.innerHTML = `
                <div class="cu-icon">⏳</div>
                <div class="cu-label">Enviando...</div>
                <div class="cu-progress"><div class="cu-progress-bar"></div></div>
            `;
            try {
                const url = await uploadFile(file, folder);
                if (target) target.value = url;
                zone.classList.remove('cu-uploading');
                zone.classList.add('cu-success-flash');
                render(url);
                setTimeout(() => zone.classList.remove('cu-success-flash'), 1000);
                zone.dispatchEvent(new CustomEvent('conecta-upload-done', { detail: { url, file } }));
            } catch (err) {
                zone.classList.remove('cu-uploading');
                render(inicial);
                const errEl = document.createElement('div');
                errEl.className = 'cu-error';
                errEl.textContent = '❌ ' + (err.message || 'Erro no upload');
                zone.appendChild(errEl);
                setTimeout(() => errEl.remove(), 5000);
            }
        }

        render(inicial);
    }

    function init() {
        injectCSS();
        document.querySelectorAll('[data-conecta-upload]').forEach(setupZone);
    }

    window.ConectaUpload = {
        uploadFile,
        setupZone,
        init,
        initAll: init
    };

    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
    else init();
})();
