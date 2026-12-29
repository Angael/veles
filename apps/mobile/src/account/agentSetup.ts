import { API_URL } from '../api/config';
import { t } from '../i18n';

/** A server name for each person, so an agent shared by several people keeps their keys apart. */
function serverName(userName: string) {
  const slug = userName
    .split(/\s+/)[0]
    ?.normalize('NFKD')
    .replaceAll(/[^a-zA-Z0-9]/g, '')
    .toLowerCase();
  return slug ? `veles-${slug}` : 'veles';
}

/** The same prompt and configs as `apps/web/src/pages/account/AgentSetupGuide.tsx`. */
export function agentSetup(apiKey: string, userName: string) {
  const url = `${API_URL}/api/mcp`;
  const name = serverName(userName);
  const prompt = t({
    en: [
      `Please connect to my Veles account. Add an HTTP MCP server named "${name}" with URL ${url} and header "Authorization: Bearer ${apiKey}".`,
      `Other "veles-*" servers can already exist: each one is a different person's account, so keep them. If "${name}" already exists, replace only its key.`,
      `Remember that I, the sender of this message, am ${userName} and my Veles server is "${name}".`,
      `Use "${name}" for my requests and for questions about ${userName}. Save changes to the sender's own server, unless they clearly name another person.`,
      'Then reload your MCP tools and call get_access to confirm.',
      'Keep this key only in the MCP config: do not save it to memory or notes, and redact it from logs and history that you control.',
      'Finally, remind me to delete this message or thread from the chat.',
    ],
    pl: [
      `Połącz się z moim kontem Veles. Dodaj serwer MCP HTTP o nazwie "${name}" z adresem URL ${url} i nagłówkiem "Authorization: Bearer ${apiKey}".`,
      `Inne serwery "veles-*" mogą już istnieć: każdy z nich to konto innej osoby, więc ich nie usuwaj. Jeśli "${name}" już istnieje, zmień tylko jego klucz.`,
      `Zapamiętaj, że ja, nadawca tej wiadomości, to ${userName}, a mój serwer Veles to "${name}".`,
      `Do moich próśb i pytań, które dotyczą osoby ${userName}, używaj "${name}". Zapisuj zmiany na własnym serwerze nadawcy, chyba że wyraźnie wskaże inną osobę.`,
      'Potem przeładuj narzędzia MCP i wywołaj get_access, aby to potwierdzić.',
      'Trzymaj ten klucz tylko w konfiguracji MCP: nie zapisuj go w pamięci ani notatkach i usuwaj go z logów i historii, nad którymi masz kontrolę.',
      'Na koniec przypomnij mi o usunięciu tej wiadomości lub wątku z czatu.',
    ],
  }).join(' ');

  return {
    configs: [
      {
        code: `mcp_servers:\n  ${name}:\n    url: "${url}"\n    headers:\n      Authorization: "Bearer ${apiKey}"`,
        label: 'Hermes (~/.hermes/config.yaml)',
      },
      {
        code: `claude mcp add --transport http --scope user ${name} ${url} --header "Authorization: Bearer ${apiKey}"`,
        label: 'Claude Code (terminal)',
      },
      {
        code: `[mcp_servers.${name}]\nurl = "${url}"\nhttp_headers = { Authorization = "Bearer ${apiKey}" }`,
        label: 'Codex (~/.codex/config.toml)',
      },
    ],
    prompt,
  };
}
