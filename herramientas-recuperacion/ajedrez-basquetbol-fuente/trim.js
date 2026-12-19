window.TC = window.TC || {};
window.trimData = img => { /* recorta el padding transparente y reduce a <=640px de alto; devuelve dataURL */
  const w = img.naturalWidth, h = img.naturalHeight, k = Math.min(1, 360 / h), sw = Math.max(1, Math.round(w * k)), sh = Math.max(1, Math.round(h * k)), c = document.createElement('canvas'); c.width = sw; c.height = sh;
  const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(img, 0, 0, sw, sh); const d = x.getImageData(0, 0, sw, sh).data; let x0 = sw, y0 = sh, x1 = -1, y1 = -1;
  for (let j = 0; j < sh; j++) for (let i = 0; i < sw; i++) if (d[(j * sw + i) * 4 + 3] > 10) { if (i < x0) x0 = i; if (i > x1) x1 = i; if (j < y0) y0 = j; if (j > y1) y1 = j; }
  if (x1 < 0) return null; const sx = x0 / k, sy = y0 / k, cw = (x1 - x0 + 1) / k, ch = (y1 - y0 + 1) / k, f = Math.min(1, 640 / ch), o = document.createElement('canvas'); o.width = Math.round(cw * f); o.height = Math.round(ch * f);
  o.getContext('2d').drawImage(img, sx, sy, Math.min(cw, w - sx), Math.min(ch, h - sy), 0, 0, o.width, o.height); return o.toDataURL('image/png'); };
window.trimImg = el => { const done = () => el.classList.add('ok'); try { if (el.dataset.t || !el.naturalWidth) { done(); return; } el.dataset.t = '1'; const key = el.currentSrc || el.src; if (window.TC[key]) { el.src = window.TC[key]; done(); return; } const u = trimData(el); if (u) { window.TC[key] = u; el.src = u; } } catch (e) { } done(); };
window.preMascots = () => ['BM', 'BB', 'FS', 'VB', 'AT', 'NA', 'AJ'].forEach(id => { const i = new Image(); i.onload = () => { try { const key = i.src, u = trimData(i); if (u) window.TC[key] = u; } catch (e) { } }; i.src = `mascotas/${id}.png`; });
window.mfb = el => { const p = el.parentNode; p.innerHTML = '<img class="fullemb" src="../portada/intercarrera.png" alt="Escudo Intercarreras" onload="trimImg(this)">'; };
