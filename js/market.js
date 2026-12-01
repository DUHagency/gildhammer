// The market — artists' work, curated, from data/artists.json. We store
// nothing: every piece links to the artist's own listing, and the buyer buys
// there, from the artist. No cart, no photos copied, no files kept.
(() => {
  const { esc, load } = window.GH;
  const $ = (id) => document.getElementById(id);
  let data = { kinds: [], artists: [] }, kind = null, q = '';

  const money = (p) => (typeof p.price === 'number' ? `$${p.price.toFixed(2)}${p.currency && p.currency !== 'USD' ? ` ${esc(p.currency)}` : ''}` : 'Price on the listing');
  const host = (u) => { try { return new URL(u).hostname.replace(/^www\./, ''); } catch { return ''; } };

  function draw() {
    const kindName = Object.fromEntries(data.kinds);
    const words = q.toLowerCase().split(/\s+/).filter(Boolean);
    const pieces = data.artists.flatMap((a) => (a.pieces || [])
      .filter((p) => p.status !== 'gone')
      .map((p) => ({ ...p, artist: a })));
    const shown = pieces.filter((p) => (!kind || p.kind === kind)
      && words.every((w) => [p.name, p.kind, kindName[p.kind], p.artist.name, p.artist.town, p.artist.craft].join(' ').toLowerCase().includes(w)));
    $('kinds').innerHTML = data.kinds.filter(([id]) => pieces.some((p) => p.kind === id))
      .map(([id, name]) => `<button class="chip" type="button" data-kind="${esc(id)}" aria-pressed="${id === kind}">${esc(name)}</button>`).join('');
    $('count').textContent = pieces.length
      ? `${shown.length} of ${pieces.length} pieces from ${data.artists.length} artist${data.artists.length === 1 ? '' : 's'}`
      : 'The hall is open and the first artists are being asked. No piece is listed yet.';
    $('pieces').innerHTML = shown.map((p) => `
      <li class="tile good">
        <span class="cat">${esc(kindName[p.kind] || p.kind)} · ${esc(p.artist.name)}${p.artist.town ? `, ${esc(p.artist.town)}` : ''}</span>
        <h3>${esc(p.name)}</h3>
        <span class="price">${money(p)}</span>
        <span class="basis">As listed by the artist on ${esc(p.read)}${p.checked ? ` · link checked ${esc(p.checked)}` : ''}</span>
        <a class="btn primary" href="${esc(p.listing_url)}" rel="noopener" target="_blank">Buy from the artist · ${esc(host(p.listing_url))}</a>
      </li>`).join('');
    $('artists').innerHTML = data.artists.length ? data.artists.map((a) => `
      <li><h4>${esc(a.name)}</h4>${a.consent && a.consent.status !== 'yes' ? '<p class="lane-law"><strong>Not asked yet.</strong> Listed from their public shop while this copy is locked; they will be asked before anyone else sees it.</p>' : ''}<p>${esc(a.craft || '')}${a.town ? ` · ${esc(a.town)}${a.state ? `, ${esc(a.state)}` : ''}` : ''}</p>${a.about ? `<p>${esc(a.about)}</p>` : ''}<p><a href="${esc(a.shop_url)}" rel="noopener" target="_blank">Their shop · ${esc(host(a.shop_url))}</a></p></li>`).join('')
      : '<li><p>None yet. The first artists will be here when they have said yes.</p></li>';
  }

  document.addEventListener('click', (e) => {
    const t = e.target.closest('button[data-kind]');
    if (!t) return;
    kind = kind === t.dataset.kind ? null : t.dataset.kind;
    draw();
  });

  document.addEventListener('DOMContentLoaded', async () => {
    $('find').addEventListener('input', (e) => { q = e.target.value; draw(); });
    try { data = await load('data/artists.json'); }
    catch { $('count').textContent = 'The market could not be read — try again soon.'; return; }
    draw();
  });
})();
