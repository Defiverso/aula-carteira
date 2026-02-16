const crypto = require('crypto');
const nacl = require('tweetnacl');
const fs = require('fs');
const {
    bip39, log, pause, close, chalk, bs58, ed25519, ask
} = require('./utils');

async function main() {
    log.clear();
    log.header("AULA 03: Hash e Criptografia");

    // 1. Origem Única (Semente Mestra)
    // Usamos a seed de exemplo "All Zeros" (mesma de todas as aulas)
    const mnemonic = "abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon about";
    const seed = bip39.mnemonicToSeedSync(mnemonic);
    log.cyan(`Mnemônico: ${chalk.yellow(mnemonic)}`);

    // 2. Seleção do "Cofre" (Index)
    const userIndex = await ask("Qual indice de cofre voce quer usar para criptografar?");
    const index = parseInt(userIndex) || 0;
    log.separator();

    // 3. Derivando a Chave do Índice escolhido (Solana Path)
    const pathSOL = `m/44'/501'/0'/${index}'`;
    const derivedSeed = ed25519.derivePath(pathSOL, seed.toString('hex'));

    // Convertemos a semente para um par de chaves de criptografia (Curve25519)
    const keyPair = nacl.box.keyPair.fromSecretKey(derivedSeed.key);

    log.step(`Arquivo Puro`);
    log.cyan(`Chave Pública do Cofre: ${chalk.green(bs58.encode(keyPair.publicKey))}`);

    // 4. Lendo o arquivo original
    const fileContent = fs.readFileSync('README.md');

    // Hash SHA-256 do arquivo (impressão digital única do conteúdo)
    const hash = crypto.createHash('sha256').update(fileContent).digest('hex');
    log.separator();
    log.cyan(`Hash SHA256 do arquivo: ${chalk.green(hash)}`);
    log.separator();
    log.cyan(`Arquivo original: ${chalk.green('README.md')}`);
    log.yellow(`Conteúdo do arquivo: \n ${chalk.red(fileContent.toString().substring(0, 100) + "...")}`);

    // Nonce = "Number used ONCE" — garante que criptografar a mesma mensagem gere resultados diferentes
    // Para simplificar, usamos um nonce zerado
    const nonce = new Uint8Array(nacl.box.nonceLength);

    // Criptografar: nacl.box(mensagem, nonce, pubKey_destino, privKey_remetente)
    // Aqui enviamos para nós mesmos (mesma chave), mas funciona igual entre 2 pessoas
    const encryptedContent = nacl.box(
        fileContent,
        nonce,
        keyPair.publicKey,
        keyPair.secretKey
    );

    // Não precisamos salvar o nonce no arquivo pois estamos usando um fixo (zeros)
    const secretFileName = `README.${index}.secret.md`;
    fs.writeFileSync(secretFileName, encryptedContent);
    log.step(`Arquivo Criptografado`);
    log.cyan(`Chave Privada do Cofre: ${chalk.green(bs58.encode(keyPair.secretKey))}`);
    const hashCriptografado = crypto.createHash('sha256').update(encryptedContent).digest('hex');
    log.separator();
    log.cyan(`Hash SHA256 do arquivo: ${chalk.green(hashCriptografado)}`);
    log.separator();
    log.cyan(`Arquivo criptografado: ${chalk.green(secretFileName)}`);
    log.yellow(`Conteúdo do arquivo: \n ${chalk.red(Buffer.from(encryptedContent).toString('utf8').substring(0, 100) + "...")}`);
    log.separator();
    // 5. Tentativa de Recuperação (Abrir o Cofre)
    await pause("Agora vamos tentar abrir esse cofre com a mesma chave...");

    const encryptedFile = fs.readFileSync(secretFileName);

    const decrypted = nacl.box.open(
        encryptedFile,
        nonce,
        keyPair.publicKey,
        keyPair.secretKey
    );

    if (decrypted) {
        const decryptedFile = `README.${index}.decrypted.md`;
        fs.writeFileSync(decryptedFile, Buffer.from(decrypted));
        log.green("🔓 SUCESSO! A chave do índice " + index + " abriu o arquivo.");
        log.cyan("Início do conteúdo recuperado:");
        console.log(chalk.dim(Buffer.from(decrypted).toString().substring(0, 150) + "..."));
    } else {
        log.red("❌ FALHA! Esse índice não possui a chave certa para este arquivo.");
    }

    close();
}

main();