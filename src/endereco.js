import net from "node:net";

// Redes privadas e locais: é de onde o proxy (Traefik, Caddy) se liga ao app.
const REDES_PRIVADAS = new net.BlockList();
for (const [rede, bits] of [
  ["10.0.0.0", 8],
  ["172.16.0.0", 12],
  ["192.168.0.0", 16],
  ["127.0.0.0", 8],
]) {
  REDES_PRIVADAS.addSubnet(rede, bits, "ipv4");
}
REDES_PRIVADAS.addAddress("::1", "ipv6");
REDES_PRIVADAS.addSubnet("fc00::", 7, "ipv6");

// Endereço de internet de quem fez o pedido (T14 research §4). Atrás do proxy, é o ÚLTIMO item de
// X-Forwarded-For, o que o próprio proxy escreveu; os anteriores podem ter sido forjados. Quem se
// liga direto de fora não é o nosso proxy, e o cabeçalho dele não vale nada.
export function enderecoDoCliente({ headers, socket }) {
  const daConexao = semPrefixoIpv4(socket.remoteAddress ?? "");
  if (!ehPrivado(daConexao)) return daConexao;
  const encaminhado = semPrefixoIpv4((headers["x-forwarded-for"] ?? "").split(",").at(-1).trim());
  return net.isIP(encaminhado) ? encaminhado : daConexao;
}

function ehPrivado(endereco) {
  const versao = net.isIP(endereco);
  return versao !== 0 && REDES_PRIVADAS.check(endereco, versao === 6 ? "ipv6" : "ipv4");
}

// Node mostra IPv4 como "::ffff:1.2.3.4" quando o servidor escuta também em IPv6.
function semPrefixoIpv4(endereco) {
  return endereco.replace(/^::ffff:(?=\d+\.)/i, "");
}
