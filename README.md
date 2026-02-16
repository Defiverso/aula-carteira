# 🔐 Aula de Carteiras Cripto

> **Defiverso** — A Maior Comunidade Cripto do Brasil

Material prático para aprender os fundamentos de carteiras de criptomoedas: geração de chaves, derivação hierárquica, assinatura digital e criptografia ponto-a-ponto.

---

## 📋 Pré-requisitos

| Requisito | Versão mínima |
|-----------|---------------|
| [Node.js](https://nodejs.org/) | `>= 18` |
| npm | `>= 9` |

## 🚀 Instalação

```bash
git clone <url-do-repositorio>
cd aula-carteiras
npm install
```

---

## 📚 Aulas

| # | Arquivo | Tema | Comando |
|---|---------|------|---------|
| 00 | `00-BIP39.js` | **Mnemônico & Seed** — Geração de frases (12 palavras), validação e derivação da seed binária | `npm run aula:00` |
| 01 | `01-BIP32.js` | **Carteiras HD** — Derivação hierárquica de chaves (BIP-32/44/84) para BTC, ETH e SOL | `npm run aula:01` |
| 02 | `02-ASSINATURAS.js` | **Assinaturas Digitais** — Assinar e verificar mensagens em BTC (BIP-137), ETH e SOL | `npm run aula:02` |
| 03 | `03-CRIPTOGRAFIA.js` | **Criptografia de Arquivo** — Criptografar e descriptografar arquivo usando `nacl.box` (Curve25519) | `npm run aula:03` |
| 04 | `04-CHAT.js` | **Chat P2P Criptografado** — Troca de mensagens criptografadas entre dois participantes | `npm run aula:04` |

> 💡 Você também pode rodar cada aula diretamente: `node 00-BIP39.js`

---

## 🧠 Conceitos-Chave

### BIP-39 — Mnemônico
Uma frase de 12 (ou 24) palavras que codifica a entropia usada para gerar a **seed** (semente mestra). A última palavra serve como **checksum** das anteriores.

### BIP-32 — Carteiras Hierárquicas Determinísticas (HD)
A partir de uma única seed, é possível derivar **infinitas** chaves organizadas em árvore. Cada "caminho" (path) define uma chave diferente.

### Caminhos de Derivação

```
Bitcoin (SegWit):  m/84'/0'/0'/0/index
Ethereum:          m/44'/60'/0'/0/index
Solana:            m/44'/501'/0'/0'/index'
```

### Curvas Criptográficas
- **secp256k1** → Bitcoin, Ethereum
- **Ed25519** → Solana

### Criptografia Assimétrica (`nacl.box`)
Usa um par de chaves (pública + privada) para criptografar mensagens entre dois participantes. O remetente usa **sua chave privada** + a **chave pública do destinatário**.

---

## ⚠️ Aviso de Segurança

> [!CAUTION]
> O mnemônico `abandon abandon ... about` é uma **seed de exemplo conhecida publicamente**. **NUNCA** a use para guardar fundos reais. Qualquer pessoa que conheça essa frase tem acesso total às chaves.

---

## 📦 Dependências

| Pacote | Uso |
|--------|-----|
| `bip39` | Geração e validação de mnemônicos |
| `bip32` | Derivação de chaves HD (secp256k1) |
| `bitcoinjs-lib` | Endereços Bitcoin (P2WPKH SegWit) |
| `ecpair` / `tiny-secp256k1` | Pares de chaves ECDSA |
| `ethers` | Carteiras e assinaturas Ethereum |
| `ed25519-hd-key` | Derivação de chaves Ed25519 |
| `@solana/web3.js` | Keypairs Solana |
| `tweetnacl` | Criptografia assimétrica (NaCl) |
| `chalk` | Cores no terminal |
| `bs58` | Codificação Base58 |

---

## 📄 Licença

ISC — Uso livre para fins educacionais.
