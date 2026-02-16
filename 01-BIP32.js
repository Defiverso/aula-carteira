const {
    bip32, bip39, bitcoin, network, log, pause, close, chalk, bs58, ethers, ed25519, Keypair, ask
} = require('./utils');

async function main() {
    log.clear();
    log.header("AULA 01: BIP-32 - CARTEIRAS HD (Hierarchical Deterministic)");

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

    // ------------------------------------------------------------------------
    // 2. BITCOIN (BIP-84 - Native SegWit) - m/84'/0'/0'
    // ------------------------------------------------------------------------
    const root = bip32.fromSeed(seed, network);
    await pause(">>> 2. Derivação BITCOIN (m/84'/0'/0')");
    log.step("Bitcoin (Native SegWit)");

    const pathBTC = "m/84'/0'/0'";
    const accountBTC = root.derivePath(pathBTC);
    const xpubBTC = accountBTC.neutered().toBase58();

    log.cyan(`Caminho: ${pathBTC}`);
    log.cyan(`Chave privada extendida (Conta Bitcoin): ${chalk.green(accountBTC.toBase58())}`);
    log.cyan(`Chave publica extendida (Conta Bitcoin): ${chalk.green(xpubBTC)}`);
    log.cyan(`Chave privada para o indice ${index}: ${chalk.red(accountBTC.derive(index).toWIF())}`);
    log.cyan(`Chave publica para o indice ${index}: ${chalk.green(accountBTC.derive(index).neutered().toBase58())}`);
    log.cyan(`Endereço para o indice ${index}: ${chalk.green(bitcoin.payments.p2wpkh({ pubkey: accountBTC.derive(index).publicKey, network }).address)}`);

    // ------------------------------------------------------------------------
    // 3. ETHEREUM (BIP-44) - m/44'/60'/0'/0
    // ------------------------------------------------------------------------
    await pause(">>> 3. Derivação ETHEREUM (m/44'/60'/0'/0)");
    log.step("Ethereum (Standard BIP-44)");

    const pathETH = "m/44'/60'/0'/0";
    const accountETH = root.derivePath(pathETH);
    const xpubETH = accountETH.neutered().toBase58();

    log.cyan(`Caminho: ${pathETH}`);
    log.cyan(`Chave privada extendida (Conta Ethereum): ${chalk.green(accountETH.toBase58())}`);
    log.cyan(`Chave publica extendida (Conta Ethereum): ${chalk.green(xpubETH)}`);

    // O `bip32` padrão gera chaves comprimidas (33 bytes). 
    // Ethereum usa endereços derivados dos ultimos 20 bytes do hash keccak256 da chave pública (geralmente não comprimida 64 bytes).
    const walletETH = ethers.HDNodeWallet.fromSeed(seed);
    const derivedETH = walletETH.derivePath(pathETH);
    const childETH = derivedETH.deriveChild(index);

    log.cyan(`Chave privada para o indice ${index}: ${chalk.red(childETH.privateKey)}`);
    log.cyan(`Chave publica para o indice ${index}: ${chalk.green(childETH.publicKey)}`);
    log.cyan(`Endereço para o indice ${index}: ${chalk.green(childETH.address)}`);

    // ------------------------------------------------------------------------
    // 4. SOLANA (m/44'/501'/0'/0')
    // ------------------------------------------------------------------------
    await pause(">>> 4. Derivação SOLANA (m/44'/501'/0'/0')");
    log.step("Solana (Ed25519)");

    log.cyan("Solana usa curva Ed25519, diferente de BTC/ETH.");
    log.cyan("Ela não segue estritamente o xpub/xprv do BIP-32 padrão (secp256k1), mas deriva da MESMA Seed.");

    const pathSOL = "m/44'/501'/0'/0'"; // Atenção ao ' (hardened) no final, Solana usa hardened por padrão
    log.cyan(`Caminho: ${pathSOL}`);

    const derivedSeedInfoIndex = ed25519.derivePath(`${pathSOL}/${index}'`, seed.toString('hex'));
    const keypairIndex = Keypair.fromSeed(derivedSeedInfoIndex.key);

    log.cyan(`Chave privada para o indice ${index}: ${chalk.red(bs58.encode(keypairIndex.secretKey))}`);
    log.cyan(`Chave publica para o indice ${index}: ${chalk.green(keypairIndex.publicKey.toBase58())}`);
    log.cyan(`Endereço para o indice ${index}: ${chalk.green(keypairIndex.publicKey.toBase58())}`);

    log.separator();
    close();
}

main();
