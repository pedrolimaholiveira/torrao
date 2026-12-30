// Conversa por voz: cada aparelho fala direto com os outros (WebRTC). O servidor do jogo só faz as apresentações.
export function criaVoz({ manda, avisa, mudou, op }) {
  const pares = new Map(), calados = new Set(); let meu = null, ligada = false, mudo = false, fluxo = null, gelo = [], gente = [], copia = null, ouvido = null, medidor = null, ate = 0, apertado = false, aberto = false;
  // O microfone só transmite quando deve: ao detectar voz, sempre, ou enquanto o botão é segurado.
  const abreMic = (v) => { if (v === aberto) return; aberto = v; for (const t of fluxo?.getAudioTracks() || []) t.enabled = v; mudou(); };
  function escuta() {
    if (!fluxo) return; let nivel = 1; if (medidor) { const d = new Float32Array(medidor.fftSize); medidor.getFloatTimeDomainData(d); let s = 0; for (const x of d) s += x * x; nivel = Math.sqrt(s / d.length); }
    const agora = performance.now(); if (nivel > .05 / op.vozSens ** 2) ate = agora + 700; // segura um pouco, para não cortar o fim das palavras
    abreMic(!mudo && (op.vozModo === 'aberto' || (op.vozModo === 'segurar' ? apertado : agora < ate)));
  }
  setInterval(() => { if (ligada) escuta(); }, 40);
  const fecha = (i) => { const p = pares.get(i); if (!p) return; clearTimeout(p.tenta); p.pc.onicecandidate = p.pc.ontrack = p.pc.onconnectionstatechange = null; p.pc.close(); p.som.srcObject = null; pares.delete(i); };
  function abre(i) {
    if (pares.has(i)) return pares.get(i); const pc = new RTCPeerConnection({ iceServers: gelo }), som = new Audio(), p = { pc, som, fila: [], estado: 'ligando' }; som.autoplay = true; som.muted = op.vozMuda || calados.has(i); pares.set(i, p);
    if (fluxo) for (const t of fluxo.getTracks()) pc.addTrack(t, fluxo); else pc.addTransceiver('audio', { direction: 'recvonly' });
    pc.onicecandidate = ({ candidate }) => { if (candidate) manda({ t: 'sinal', para: i, d: { c: candidate.toJSON() } }); };
    pc.ontrack = ({ streams, track }) => { som.srcObject = streams[0] || new MediaStream([track]); som.play().catch(() => {}); };
    pc.onconnectionstatechange = () => { p.estado = pc.connectionState; mudou(); if (pc.connectionState === 'failed') { fecha(i); p.falhou = true; if (meu < i) setTimeout(() => ligada && convida(i), 4000); } };
    return p;
  }
  async function convida(i) { if (!gente.some((g) => g.id === i && g.voz)) return; const { pc } = abre(i); await pc.setLocalDescription(await pc.createOffer()); manda({ t: 'sinal', para: i, d: { s: pc.localDescription } }); }
  async function sinal(de, d) {
    if (!ligada) return; try {
      if (d.s) { if (d.s.type === 'offer') { fecha(de); const { pc } = abre(de); await pc.setRemoteDescription(d.s); await pc.setLocalDescription(await pc.createAnswer()); manda({ t: 'sinal', para: de, d: { s: pc.localDescription } }); } else await pares.get(de)?.pc.setRemoteDescription(d.s); const p = pares.get(de); for (const c of p?.fila.splice(0) || []) await p.pc.addIceCandidate(c); }
      else if (d.c) { const p = pares.get(de); if (p?.pc.remoteDescription) await p.pc.addIceCandidate(d.c); else (p || abre(de)).fila.push(d.c); }
    } catch (e) { console.warn('Voz:', e.message); }
  }
  function lista(eu, l, g) { meu = eu; gente = l; if (g) gelo = g; if (!ligada) return; for (const i of [...pares.keys()]) if (!l.some((j) => j.id === i && j.voz)) fecha(i); if (l.find((j) => j.id === eu)?.voz) for (const j of l) if (j.voz && j.id !== eu && eu < j.id && !pares.has(j.id)) convida(j.id); mudou(); }
  async function liga() {
    if (ligada) return; if (!window.RTCPeerConnection || !navigator.mediaDevices?.getUserMedia) return avisa('A voz precisa do endereço https do jogo e de um navegador atualizado.');
    try { fluxo = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } }); } catch { fluxo = null; avisa('Sem acesso ao microfone. Você vai só ouvir a turma.'); }
    if (fluxo) { aberto = true; abreMic(false); try { copia = fluxo.clone(); for (const t of copia.getAudioTracks()) t.enabled = true; ouvido = new (window.AudioContext || window.webkitAudioContext)(); ouvido.resume(); medidor = ouvido.createAnalyser(); medidor.fftSize = 1024; ouvido.createMediaStreamSource(copia).connect(medidor); } catch { medidor = null; } }
    ligada = true; mudo = !fluxo; manda({ t: 'voz', v: true }); mudou();
  }
  function desliga(avisar = true) { ligada = false; for (const i of [...pares.keys()]) fecha(i); for (const f of [fluxo, copia]) f?.getTracks().forEach((t) => t.stop()); ouvido?.close().catch(() => {}); fluxo = copia = ouvido = medidor = null; aberto = apertado = false; if (avisar) manda({ t: 'voz', v: false }); mudou(); }
  return {
    liga, desliga, sinal, lista, pares,
    volta() { if (ligada) { for (const i of [...pares.keys()]) fecha(i); manda({ t: 'voz', v: true }); } }, // depois de uma queda
    silencia() { if (!fluxo) return avisa('Libere o microfone nas configurações do navegador para falar.'); mudo = !mudo; escuta(); mudou(); },
    aperta(v) { apertado = v; escuta(); }, get transmitindo() { return aberto; }, get temMic() { return !!fluxo; },
    mudaTodos() { for (const [i, p] of pares) p.som.muted = op.vozMuda || calados.has(i); mudou(); },
    cala(i) { calados.has(i) ? calados.delete(i) : calados.add(i); const p = pares.get(i); if (p) p.som.muted = op.vozMuda || calados.has(i); mudou(); },
    calado: (i) => calados.has(i), get ligada() { return ligada; }, get mudo() { return mudo; },
    falando() { const l = []; for (const [i, p] of pares) { const r = p.pc.getReceivers().find((q) => q.track?.kind === 'audio'), n = r?.getSynchronizationSources?.()[0]?.audioLevel || 0; if (n > .012 && !op.vozMuda && !calados.has(i)) l.push(i); } return l; },
  };
}
