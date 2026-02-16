const nacl = require('tweetnacl');
const {
    bip39, log, close, chalk, bs58, ed25519, ask
} = require('./utils');

async function main() {
    log.clear();
    log.header("AULA 04: CHAT (CRIPTOGRAFIA P2P)");

    // 1. Gerar identidade (cada execução gera uma chave diferente)
    // Para usar a mesma chave em todas as aulas, descomente a linha abaixo e comente a generateMnemonic:
    // const mnemonic = "abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon about";

    const mnemonic = bip39.generateMnemonic();
    log.printTable(mnemonic.split(' '));

    const seed = bip39.mnemonicToSeedSync(mnemonic);

    const myIndex = 0;

    const myDerived = ed25519.derivePath(`m/44'/501'/0'/${myIndex}'`, seed.toString('hex'));
    const myKeyPair = nacl.box.keyPair.fromSecretKey(myDerived.key);

    while (true) {
        log.separator();
        log.cyan(`Seu endereço Solana: ${chalk.green(bs58.encode(myKeyPair.publicKey))}`);
        console.log(chalk.bold("ESCOLHA UMA OPÇÃO:"));
        console.log(chalk.cyan("1. ESCREVER (Criptografar Mensagem)"));
        console.log(chalk.cyan("2. LER (Descriptografar Mensagem)"));
        console.log(chalk.red("3. SAIR"));

        const optionInput = await ask("Opção");
        const option = optionInput.trim();

        if (option === "3") break;

        // --- Opção 1: ESCREVER (Fechar com chave pública do destinatário) ---
        if (option === "1") {
            log.step(">>> MODO ESCREVER (CRIPTOGRAFAR)");

            // Para quem? (Chave Pública do Destinatário)
            const destPubKeyStr = await ask("Cole a chave pública do destinatário:");
            let destPubKeyBytes;
            try {
                destPubKeyBytes = bs58.decode(destPubKeyStr);
            } catch (e) {
                log.red("Erro: Chave pública inválida (não é Base58).");
                continue;
            }

            // Mensagem
            const message = await ask("Digite a mensagem:");

            // Gerar par de chaves EFÊMERO (descartável, usado apenas para esta mensagem)
            // Isso permite criptografar SEM precisar de uma identidade própria
            const ephemeral = nacl.box.keyPair();
            const nonce = nacl.randomBytes(nacl.box.nonceLength);

            const msgBuffer = Buffer.from(message);
            const encryptedMsg = nacl.box(
                msgBuffer,
                nonce,
                destPubKeyBytes,      // Pública do destinatário (para "fechar")
                ephemeral.secretKey   // Privada efêmera (descartada depois)
            );

            // Formato: <pubKeyEfemera>#<dadosCriptografados>#<nonce>
            // A pubKey efêmera vai junto para que o destinatário consiga abrir
            const output = [
                bs58.encode(ephemeral.publicKey),
                bs58.encode(encryptedMsg),
                bs58.encode(nonce)
            ].join('#');

            log.step("MENSAGEM CRIPTOGRAFADA (Copie e envie para o destinatário):");
            console.log(chalk.yellow(output));
        }

        // --- Opção 2: LER (Abrir com minha chave privada) ---
        else if (option === "2") {
            log.step(">>> MODO LER (DESCRIPTOGRAFAR)");

            // Colar a mensagem criptografada (formato: pubKeyEfemera#dados#nonce)
            const encryptedStr = await ask("Cole a Mensagem Criptografada:");
            let ephemeralPubKey, encryptedBytes, extractedNonce;
            try {
                const parts = encryptedStr.split('#');
                ephemeralPubKey = bs58.decode(parts[0]);
                encryptedBytes = bs58.decode(parts[1]);
                extractedNonce = bs58.decode(parts[2]);
            } catch (e) {
                log.red("Erro: Formato inválido. Esperado: <chave>#<dados>#<nonce>");
                continue;
            }

            // Descriptografar usando minha chave privada + pubKey efêmera da mensagem
            const decrypted = nacl.box.open(
                encryptedBytes,
                extractedNonce,
                ephemeralPubKey,       // Pública efêmera (veio junto com a mensagem)
                myKeyPair.secretKey    // Minha privada (só eu tenho)
            );

            if (decrypted) {
                log.green("🔓 MENSAGEM ABERTA COM SUCESSO:");
                console.log(chalk.bgGreen.black(Buffer.from(decrypted).toString('utf8')));
            } else {
                log.red("❌ FALHA AO ABRIR: Essa mensagem não foi feita para esta chave.");
            }
        }
    }

    close();
}

main();
