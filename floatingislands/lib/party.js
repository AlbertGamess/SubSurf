/* Live party rooms without a server of our own. One player's page is the host and passes everybody's place on to the others.
   PeerJS introduces the pages to each other; after that they talk directly. A room is only reachable with its six-letter code. */
'use strict';
const PartyRoom = (() => {
  const MAX = 6, LIMIT = 12000, PRE = 'floatingislands-v1-';
  const abc = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
  const rnd = n => Array.from(crypto.getRandomValues(new Uint8Array(n)), b => abc[b % abc.length]).join('');
  const clean = t => String(t).toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 6);
  const small = o => { try { return o && typeof o === 'object' && !Array.isArray(o) && JSON.stringify(o).length < LIMIT } catch (e) { return false } };
  // Resolves to a room, or throws an Error whose message is 'full', 'nobody' or 'offline'
  function open(code, host) {
    code = clean(code);
    return new Promise((ok, no) => {
      if (typeof Peer !== 'function') { no(new Error('offline')); return }
      const opt = { debug: 0, ...(window.__peerOpt || {}) }, peer = host ? new Peer(PRE + code, opt) : new Peer(opt);
      const all = new Map(), conns = new Map();            // id -> {p, t}; host only: id -> connection
      let me = host ? 'A' + rnd(7) : '', mine = {}, handler = null, onErr = null, live = false, done = false, queued = false, sendT = 0, link = null, heard = 0;
      const giveUp = setTimeout(() => fail('nobody'), 20000);
      const fail = why => { if (live || done) return; done = true; clearTimeout(giveUp); try { peer.destroy() } catch (e) {} no(new Error(why)) };
      const tell = () => { if (queued) return; queued = true; queueMicrotask(() => { queued = false; if (!handler || done) return; handler({ peers: [...all].map(([id, v]) => ({ peer: id, by: null, isMe: id === me, sameTab: id === me, kind: 'viewer', guest: false, presence: v.p, updatedAt: v.t })) }) }) };
      const put = (id, p) => { all.set(id, { p, t: Date.now() }); tell() };
      const cast = (m, not) => { for (const [id, c] of conns) if (id !== not && c.open) try { c.send(m) } catch (e) {} };
      const drop = id => { conns.delete(id); if (all.delete(id)) { cast({ k: 'bye', i: id }); tell() } };
      const close = why => { if (done) return; done = true; clearInterval(beat); clearTimeout(sendT); if (host) cast({ k: 'end' }); setTimeout(() => { try { peer.destroy() } catch (e) {} }, 150); if (why && onErr) onErr({ code: 'revoked', message: why }) };
      const flush = () => { sendT = 0; if (done) return; const m = { k: 'p', i: me, p: mine }; if (host) cast(m); else if (link && link.open) try { link.send(m) } catch (e) {} };
      const room = {
        code, host,
        presence(patch) { const next = { ...mine, ...patch }; for (const k in next) if (next[k] === null) delete next[k]; mine = JSON.parse(JSON.stringify(next)); put(me, mine); if (!sendT) sendT = setTimeout(flush, 80); return Promise.resolve() },
        onPeers(f, e) { handler = f; onErr = e; tell(); return () => { handler = null } },
        close: () => close('')
      };
      // everyone says hello every 2 seconds; whoever stays silent for 10 has gone
      const beat = setInterval(() => { const now = Date.now(); if (host) { cast({ k: 'hi' }); for (const [id, c] of conns) if (now - c.heard > 10000) { try { c.close() } catch (e) {} drop(id) } } else if (live) { try { link.send({ k: 'hi' }) } catch (e) {} if (now - heard > 12000) close('lost') } }, 2000);
      peer.on('error', e => { const t = e && e.type; if (t === 'unavailable-id') fail('taken'); else if (t === 'peer-unavailable') fail('nobody'); else if (!live) fail('offline') });
      peer.on('disconnected', () => { if (!done && host) setTimeout(() => { try { if (!done) peer.reconnect() } catch (e) {} }, 1500) });
      if (host) {
        peer.on('open', () => { live = true; clearTimeout(giveUp); put(me, mine); ok(room) });
        peer.on('connection', c => {
          c.on('open', () => {
            if (done || conns.size >= MAX - 1) { try { c.send({ k: 'full' }) } catch (e) {} setTimeout(() => c.close(), 400); return }
            const id = 'B' + rnd(7); c.heard = Date.now(); conns.set(id, c);
            c.on('data', m => { c.heard = Date.now(); if (!m || m.k !== 'p' || !small(m.p) || !conns.has(id)) return; put(id, m.p); cast({ k: 'p', i: id, p: m.p }, id) });
            c.on('close', () => drop(id)); c.on('error', () => drop(id));
            c.send({ k: 'you', i: id, all: [...all].map(([i, v]) => [i, v.p]) }); put(id, {}); cast({ k: 'p', i: id, p: {} }, id);
          });
        });
      } else {
        peer.on('open', () => {
          link = peer.connect(PRE + code, { reliable: true, serialization: 'json' });
          link.on('data', m => {
            heard = Date.now(); if (!m || done) return;
            if (m.k === 'full') fail('full');
            else if (m.k === 'you' && !live && typeof m.i === 'string') { me = m.i; for (const [i, p] of (Array.isArray(m.all) ? m.all.slice(0, MAX) : [])) if (typeof i === 'string' && small(p)) all.set(i, { p, t: Date.now() }); put(me, mine); live = true; clearTimeout(giveUp); ok(room) }
            else if (m.k === 'p' && typeof m.i === 'string' && m.i !== me && small(m.p) && (all.has(m.i) || all.size < MAX)) put(m.i, m.p);
            else if (m.k === 'bye') { all.delete(m.i); tell() }
            else if (m.k === 'end') close('ended');
          });
          link.on('close', () => live ? close('ended') : fail('nobody'));
        });
      }
      addEventListener('pagehide', () => close(''));
    });
  }
  return { open, clean, code: () => rnd(6) };
})();
