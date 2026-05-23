/* ═══════════════════════════════════════════════════════════════
   conecta-upload.js — Upload de imagens com auto-resize

   USO no HTML:
   <div data-conecta-upload
        data-target="#input-de-url"
        data-folder="prefeitura"
        data-label="Foto do prefeito"
        data-resize-w="500"
        data-resize-h="500"
        data-fit="cover">     ← "cover" (crop centro) ou "contain" (mantém proporção, fundo branco)
   </div>

   Auto-resize: imagens grandes são reduzidas via Canvas para o tamanho
   especificado, mantendo qualidade JPEG ~85%. Reduz banda e padroniza visual.
   ═══════════════════════════════════════════════════════════════ */
(function () {
    'use strict';

    function injectCSS() {
        if (document.getElementById('conecta-upload-css')) return;
        const s = document.createElement('style');
        s.id = 'conecta-upload-css';
        s.textContent = `
        .cu-zone { border: 2px dashed #E3DFD3; border-radius: 12px; padding: 1.2rem; background: #F8F5EE; cursor: pointer; transition: .2s; position: relative; min-height: 140px; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: .4rem; text-align: center; }
        .cu-zone:hover { border-color: #0F5132; background: #E6F2EC; }
        .cu-zone.cu-drag { border-color: #0F5132; background: #E6F2EC; border-style: solid; }
        .cu-zone.cu-uploading { pointer-events: none; opacity: .8; }
        .cu-icon { font-size: 1.8rem; color: #6B7280; line-height: 1; }
        .cu-label { font-weight: 600; color: #0B1F1A; font-size: .88rem; }
        .cu-hint { font-size: .72rem; color: #6B7280; line-height: 1.4; }
        .cu-hint-size { display: inline-block; background: #fff; border: 1px solid #E3DFD3; padding: 2px 8px; border-radius: 12px; font-size: .68rem; font-weight: 600; color: #0F5132; margin-top: 4px; font-family: 'Sora', sans-serif; letter-spacing: .02em; }
        .cu-input { display: none; }
        .cu-preview { width: 100%; max-width: 280px; height: auto; max-height: 220px; border-radius: 8px; object-fit: contain; background: #fff; }
        .cu-preview-wrap { position: relative; display: inline-block; }
        .cu-remove { position: absolute; top: -8px; right: -8px; background: #A0282E; color: #fff; border: none; width: 28px; height: 28px; border-radius: 50%; cursor: pointer; font-weight: 700; box-shadow: 0 2px 8px rgba(0,0,0,.2); font-size: .85rem; line-height: 1; }
        .cu-progress { width: 100%; max-width: 280px; height: 4px; background: #E3DFD3; border-radius: 2px; overflow: hidden; margin-top: .5rem; position: relative; }
        .cu-progress-bar { height: 100%; background: linear-gradient(90deg, #0F5132, #FFB81C); position: absolute; left: 0; top: 0; animation: cuProgress 1.4s ease-in-out infinite; width: 35%; }
        @keyframes cuProgress { 0% { left: -35%; } 100% { left: 100%; } }
        .cu-error { color: #A0282E; font-size: .78rem; margin-top: .5rem; max-width: 280px; }
        .cu-success-flash { animation: cuFlash 1s ease; }
        @keyframes cuFlash { 0%, 100% { background: #F8F5EE; } 50% { background: #D1FAE5; } }
        .cu-stage { font-size: .72rem; color: #6B7280; font-style: italic; }
        `;
        document.head.appendChild(s);
    }

    // ═══ AUTO-RESIZE com Canvas ═══
    function resizeImage(file, targetW, targetH, fit) {
        return new Promise((resolve, reject) => {
            // Se for SVG ou GIF animado, mantém original (Canvas perde animação)
            if (file.type === 'image/svg+xml' || file.type === 'image/gif') {
                return resolve(file);
            }

            const reader = new FileReader();
            reader.onerror = () => reject(new Error('Erro ao ler arquivo'));
            reader.onload = (e) => {
                const img = new Image();
                img.onerror = () => reject(new Error('Imagem corrompida ou formato inválido'));
                img.onload = () => {
                    try {
                        const out = drawToCanvas(img, targetW, targetH, fit);
                        // Mantém PNG se tiver transparência (brasão/logo); senão JPEG
                        const useJpeg = !needsTransparency(file.type, fit);
                        const mime = useJpeg ? 'image/jpeg' : 'image/png';
                        const quality = useJpeg ? 0.88 : undefined;
                        out.toBlob((blob) => {
                            if (!blob) return reject(new Error('Erro ao gerar imagem'));
                            const ext = useJpeg ? 'jpg' : 'png';
                            const newName = (file.name.split('.')[0] || 'imagem') + '.' + ext;
                            const newFile = new File([blob], newName, { type: mime });
                            resolve(newFile);
                        }, mime, quality);
                    } catch (err) { reject(err); }
                };
                img.src = e.target.result;
            };
            reader.readAsDataURL(file);
        });
    }

    function needsTransparency(originalType, fit) {
        // PNG com modo "contain" geralmente é logo/brasão — preserva transparência
        return originalType === 'image/png' && fit === 'contain';
    }

    function drawToCanvas(img, targetW, targetH, fit) {
        const canvas = document.createElement('canvas');

        // Se não definiu tamanho, só reduz se for muito grande
        if (!targetW || !targetH) {
            const MAX = 1600;
            let w = img.naturalWidth, h = img.naturalHeight;
            if (w > MAX || h > MAX) {
                const r = Math.min(MAX / w, MAX / h);
                w = Math.round(w * r); h = Math.round(h * r);
            }
            canvas.width = w; canvas.height = h;
            const ctx = canvas.getContext('2d');
            ctx.imageSmoothingEnabled = true;
            ctx.imageSmoothingQuality = 'high';
            ctx.drawImage(img, 0, 0, w, h);
            return canvas;
        }

        canvas.width = targetW;
        canvas.height = targetH;
        const ctx = canvas.getContext('2d');

        // Fundo branco para JPEG (sem transparência)
        if (fit === 'contain') {
            ctx.fillStyle = '#FFFFFF';
            ctx.fillRect(0, 0, targetW, targetH);
        }

        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = 'high';

        const srcW = img.naturalWidth, srcH = img.naturalHeight;
        const srcRatio = srcW / srcH;
        const dstRatio = targetW / targetH;

        let dx, dy, dw, dh, sx, sy, sw, sh;

        if (fit === 'contain') {
            // Cabe inteira, com bordas brancas se necessário
            if (srcRatio > dstRatio) {
                dw = targetW; dh = targetW / srcRatio;
                dx = 0; dy = (targetH - dh) / 2;
            } else {
                dh = targetH; dw = targetH * srcRatio;
                dx = (targetW - dw) / 2; dy = 0;
            }
            ctx.drawImage(img, dx, dy, dw, dh);
        } else {
            // cover (padrão): preenche tudo, recorta excesso do centro
            if (srcRatio > dstRatio) {
                // imagem mais larga → recorta laterais
                sh = srcH;
                sw = sh * dstRatio;
                sx = (srcW - sw) / 2;
                sy = 0;
            } else {
                // imagem mais alta → recorta topo/base
                sw = srcW;
                sh = sw / dstRatio;
                sx = 0;
                sy = (srcH - sh) / 2;
            }
            ctx.drawImage(img, sx, sy, sw, sh, 0, 0, targetW, targetH);
        }

        return canvas;
    }

    async function uploadFile(file, folder = 'misc') {
        if (!window.criarSupabaseClient) throw new Error('config.js não carregado');
        const db = window.criarSupabaseClient();
        if (!db) throw new Error('Supabase não disponível');

        if (file.size > 10 * 1024 * 1024) throw new Error('Imagem maior que 10MB. Reduza antes.');
        if (!file.type.startsWith('image/')) throw new Error('Apenas imagens (JPG, PNG, WEBP).');

        const ext = (file.name.split('.').pop() || 'jpg').toLowerCase();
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
        const resizeW = parseInt(zone.dataset.resizeW) || 0;
        const resizeH = parseInt(zone.dataset.resizeH) || 0;
        const fit = zone.dataset.fit || 'cover';
        const target = targetSel ? document.querySelector(targetSel) : null;

        zone.classList.add('cu-zone');
        const inicial = target?.value || zone.dataset.initial || '';

        const sizeHint = (resizeW && resizeH)
            ? (resizeW === resizeH
                ? `<div class="cu-hint-size">📐 Recomendado: ${resizeW}×${resizeH}px (quadrada)</div>`
                : `<div class="cu-hint-size">📐 Recomendado: ${resizeW}×${resizeH}px</div>`)
            : '';
        const ajusteMsg = (resizeW && resizeH)
            ? `Será ajustada automaticamente${fit === 'contain' ? ' (com fundo branco se necessário)' : ' (corte centralizado)'}`
            : 'Será reduzida se for muito grande';

        function render(url) {
            if (url) {
                zone.innerHTML = `
                    <div class="cu-preview-wrap">
                        <img class="cu-preview" src="${url}" alt="${escapeAttr(label)}" style="${fit === 'cover' ? 'object-fit:cover;width:200px;height:200px' : ''}">
                        <button type="button" class="cu-remove" title="Remover">×</button>
                    </div>
                    <div class="cu-hint">Clique para trocar ou arraste outra imagem</div>
                    ${sizeHint}
                    <input type="file" class="cu-input" accept="image/*">
                `;
                zone.querySelector('.cu-remove').addEventListener('click', (e) => {
                    e.stopPropagation();
                    if (target) {
                        target.value = '';
                        target.dispatchEvent(new Event('change'));
                    }
                    render(null);
                });
            } else {
                zone.innerHTML = `
                    <div class="cu-icon">📷</div>
                    <div class="cu-label">${escapeHtml(label)}</div>
                    <div class="cu-hint">Clique ou arraste uma imagem (até 10MB)</div>
                    ${sizeHint}
                    <div class="cu-hint" style="font-size:.68rem;color:#9CA3AF">${ajusteMsg}</div>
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

        async function doUpload(originalFile) {
            zone.classList.add('cu-uploading');
            zone.innerHTML = `
                <div class="cu-icon">⚙️</div>
                <div class="cu-label">Otimizando imagem...</div>
                <div class="cu-stage" id="cuStage">Ajustando tamanho</div>
                <div class="cu-progress"><div class="cu-progress-bar"></div></div>
            `;
            try {
                // 1. Redimensiona via Canvas
                let processed = originalFile;
                try {
                    processed = await resizeImage(originalFile, resizeW, resizeH, fit);
                    document.getElementById('cuStage') && (document.getElementById('cuStage').textContent = 'Enviando para o servidor');
                } catch (resizeErr) {
                    // Falhou no resize? envia original
                    console.warn('Resize falhou, enviando original:', resizeErr);
                    processed = originalFile;
                }

                // 2. Upload
                const url = await uploadFile(processed, folder);
                if (target) {
                    target.value = url;
                    target.dispatchEvent(new Event('change'));
                }
                zone.classList.remove('cu-uploading');
                zone.classList.add('cu-success-flash');
                render(url);
                setTimeout(() => zone.classList.remove('cu-success-flash'), 1000);
                zone.dispatchEvent(new CustomEvent('conecta-upload-done', { detail: { url, file: processed } }));
            } catch (err) {
                zone.classList.remove('cu-uploading');
                render(inicial);
                const errEl = document.createElement('div');
                errEl.className = 'cu-error';
                errEl.textContent = '❌ ' + (err.message || 'Erro no upload');
                zone.appendChild(errEl);
                setTimeout(() => errEl.remove(), 6000);
            }
        }

        render(inicial);
    }

    function escapeHtml(s) {
        return (s == null ? '' : String(s)).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    }
    function escapeAttr(s) {
        return (s == null ? '' : String(s)).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
    }

    function init() {
        injectCSS();
        document.querySelectorAll('[data-conecta-upload]').forEach(setupZone);
    }

    window.ConectaUpload = {
        uploadFile,
        resizeImage,
        setupZone,
        init,
        initAll: init
    };

    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
    else init();
})();
