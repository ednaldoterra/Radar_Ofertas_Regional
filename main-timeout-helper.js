/**
 * Auxiliar com timeout curto (3 segundos) para evitar bloqueio e net::ERR_CONNECTION_TIMED_OUT.
 * Cole no topo do seu main.js e utilize nas chamadas de rede externas.
 */
async function fetchComTimeout(url, opcoes = {}, limiteMs = 3000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), limiteMs);
  try {
    const resposta = await fetch(url, { ...opcoes, signal: controller.signal });
    return resposta;
  } catch (erro) {
    console.warn("Falha ou timeout na chamada de rede:", url, erro);
    return null;
  } finally {
    clearTimeout(timer);
  }
}
