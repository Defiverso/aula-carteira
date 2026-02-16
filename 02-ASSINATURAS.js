const crypto = require('crypto');
const nacl = require('tweetnacl');
const {
    bip32, bip39, bitcoin, network, log, pause, close, chalk, bs58, ethers, ed25519, Keypair, ask
} = require('./utils');

async function main() {
    log.clear();
    log.header("AULA 02: ASSINATURAS");

    // ------------------------------------------------------------------------
    // 1. GERAR SEED MESTRA
    // ------------------------------------------------------------------------
    await pause(">>> 1. Gerar Seed Mestra (Master Seed)");

    const mnemonic = "abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon about";
    log.cyan(`Mnemônico: ${chalk.yellow(mnemonic)}`);

    const seed = bip39.mnemonicToSeedSync(mnemonic);
    log.green(`Seed (Hex): ${seed.toString('hex')}`);
    log.separator();
    const userIndex = await ask("Qual indice voce quer gerar?");
    const index = parseInt(userIndex) || 0;

    const message = await ask("Qual mensagem voce quer assinar?");
    log.separator();

    // ------------------------------------------------------------------------
    // 2. Assinar com BITCOIN (BIP-84 - Native SegWit) - m/84'/0'/0'
    // ------------------------------------------------------------------------
    await pause(">>> 2. Assinar (FECHAR) com BITCOIN");
    const root = bip32.fromSeed(seed, network);
    log.step("Bitcoin (Native SegWit) - FECHAR COM CHAVE PRIVADA");

    const pathBTC = "m/84'/0'/0'";
    const accountBTC = root.derivePath(pathBTC);

    const keyPair = accountBTC.derive(index);
    const address = bitcoin.payments.p2wpkh({ pubkey: keyPair.publicKey, network }).address;

    log.cyan(`Endereço para o indice ${index}: ${chalk.green(address)}`);

    // Implementação manual do "Bitcoin Signed Message" (BIP-137)
    // O prefixo evita que uma transação legítima seja confundida com uma assinatura de mensagem
    const messagePrefix = "\x18Bitcoin Signed Message:\n";

    function varuint(len) {
        if (len < 0xfd) {
            return Buffer.from([len]);
        } else if (len <= 0xffff) {
            const buf = Buffer.alloc(3);
            buf[0] = 0xfd;
            buf.writeUInt16LE(len, 1);
            return buf;
        } else {
            const buf = Buffer.alloc(5);
            buf[0] = 0xfe;
            buf.writeUInt32LE(len, 1);
            return buf;
        }
    }

    const messageBuffer = Buffer.from(message, 'utf8');
    const prefixBuffer = Buffer.concat([
        Buffer.from(messagePrefix, 'utf8'),
        varuint(messageBuffer.length),
        messageBuffer
    ]);

    const hash = crypto.createHash('sha256').update(
        crypto.createHash('sha256').update(prefixBuffer).digest()
    ).digest();

    const tinysecp = require('tiny-secp256k1');

    const { signature, recoveryId } = tinysecp.signRecoverable(hash, keyPair.privateKey);

    // Header BIP-137: 27 (base) + 4 (compressed) + 8 (SegWit P2WPKH) + recoveryId
    const header = 27 + 4 + 8 + recoveryId;

    const signatureBuffer = Buffer.concat([
        Buffer.from([header]),
        Buffer.from(signature)
    ]);

    const signatureBase64 = signatureBuffer.toString('base64');
    log.cyan(`Mensagem: ${chalk.yellow(message)}`);
    log.cyan(`Assinatura (Base64) para o indice ${index}: ${chalk.green(signatureBase64)}`);

    const recoveredPubBytes = tinysecp.recover(hash, signature, recoveryId, true);
    const isValidBTC = Buffer.from(recoveredPubBytes).equals(keyPair.publicKey);
    log.cyan(`Assinatura valida (Verificação local): ${chalk.green(isValidBTC)}`);
    log.yellow('Verifique em https://tools.qz.sg/');


    // ------------------------------------------------------------------------
    // 3. ETHEREUM (BIP-44) - m/44'/60'/0'/0
    // ------------------------------------------------------------------------
    await pause(">>> 3. Assinar com ETHEREUM");
    log.step("Ethereum (Standard BIP-44)");

    const pathETH = "m/44'/60'/0'/0";
    const walletETH = ethers.HDNodeWallet.fromSeed(seed);
    const derivedETH = walletETH.derivePath(pathETH);
    const childETH = derivedETH.deriveChild(index);

    log.cyan(`Endereço para o indice ${index}: ${chalk.green(childETH.address)}`);
    const signatureETH = await childETH.signMessage(message);
    log.cyan(`Mensagem: ${chalk.yellow(message)}`);
    log.cyan(`Assinatura para o indice ${index}: ${chalk.green(signatureETH)}`);

    const recoveredAddrETH = ethers.verifyMessage(message, signatureETH);
    const isValidETH = (recoveredAddrETH === childETH.address);
    log.cyan(`Assinatura valida: ${chalk.green(isValidETH)}`);
    log.yellow('Verifique em https://etherscan.io/verifiedsignatures');

    // ------------------------------------------------------------------------
    // 4. SOLANA (m/44'/501'/0'/0')
    // ------------------------------------------------------------------------
    await pause(">>> 4. Assinar com SOLANA");
    log.step("Solana (Ed25519)");

    const pathSOL = "m/44'/501'/0'/0'";
    const derivedSeedInfoIndex = ed25519.derivePath(`${pathSOL}/${index}'`, seed.toString('hex'));
    const keypairIndex = Keypair.fromSeed(derivedSeedInfoIndex.key);

    log.cyan(`Endereço para o indice ${index}: ${chalk.green(keypairIndex.publicKey.toBase58())}`);
    const signatureSOL = nacl.sign.detached(Buffer.from(message), keypairIndex.secretKey);
    log.cyan(`Mensagem: ${chalk.yellow(message)}`);
    log.cyan(`Assinatura para o indice ${index}: ${chalk.green(bs58.encode(signatureSOL))}`);

    const isValidSOL = nacl.sign.detached.verify(Buffer.from(message), signatureSOL, keypairIndex.publicKey.toBytes());
    log.cyan(`Assinatura valida: ${chalk.green(isValidSOL)}`);
    log.yellow('Verifique em https://solscan.io/verifiedsignatures');

    log.separator();
    close();
}

main();
