const {
    bip39, ethers, bitcoin, network, ECPair, Keypair, ed25519, bip32,
    pause, log, close, chalk, bs58
} = require('./utils');

async function main() {
    log.clear();
    log.header("AULA 00: BIP-39 - O MNEMÔNICO");

    // ------------------------------------------------------------------------
    // 1. O MNEMÔNICO Bip 39
    // ------------------------------------------------------------------------

    //Vamos usar um mnemônico de exemplo (All Zeros) como exemplo.
    // Frase "All Zeros" em English:
    // 11 vezes a palavra de índice 1 ("abandon") + checksum ("about") índice 4
    const mnemonic = "abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon about";

    const mnemonicArray = mnemonic.split(" ");
    log.printTable(mnemonicArray);

    console.log(`a ultima palavra é: ${chalk.yellow(mnemonic.split(" ").pop())} ela valida as 11 palavras anteriores`);

    const isValid = bip39.validateMnemonic(mnemonic);
    console.log(`A frase é válida? ${isValid ? "✅" : "❌"}`);

    const korList = bip39.wordlists.korean;

    // Frase "All Zeros" em Coreano:
    // 11 vezes a palavra de índice 1 ("가격") + checksum ("가능") índice 4
    const mnemonicCoreano = "가격 가격 가격 가격 가격 가격 가격 가격 가격 가격 가격 가능";

    const mnemonicCoreanoArray = mnemonicCoreano.split(" ");
    log.printTable(mnemonicCoreanoArray);

    console.log(`a ultima palavra é: ${chalk.yellow(mnemonicCoreano.split(" ").pop())} ela valida as 11 palavras anteriores`);

    const isValidCoreano = bip39.validateMnemonic(mnemonicCoreano, korList);
    console.log(`A frase é válida? ${isValidCoreano ? "✅" : "❌"}`);

    await pause(">>> Gerar Seed e Endereços");

    // ------------------------------------------------------------------------
    // 2. A SEED (Semente)
    // ------------------------------------------------------------------------
    log.step("2. Gerando a Seed Binária (BIP-39)");
    log.cyan("A seed é a raiz de todas as chaves.");

    const seed = bip39.mnemonicToSeedSync(mnemonic);
    console.log(`Seed Inglês (Hex): ${chalk.green(seed.toString('hex'))}`);

    const seedCoreano = bip39.mnemonicToSeedSync(mnemonicCoreano);
    console.log(`Seed Coreano (Hex): ${chalk.green(seedCoreano.toString('hex'))}`);

    await pause(">>> Ver Endereço Ethereum");

    // ------------------------------------------------------------------------
    // 3. ETHEREUM (BIP-44 / BIP-32)
    // ------------------------------------------------------------------------
    log.step("3. Endereço Ethereum");
    log.cyan("Padrão: m/44'/60'/0'/0/0");

    const wallet = ethers.HDNodeWallet.fromSeed(seed);
    const ethAddress = wallet.address;

    log.cyan(`Chave Privada ETH Inglês: ${chalk.green(wallet.privateKey)}`);
    log.cyan(`Chave Pública ETH Inglês: ${chalk.green(wallet.publicKey)}`);

    log.green(`Endereço ETH Inglês: ${ethAddress}`);

    const walletKor = ethers.HDNodeWallet.fromSeed(seedCoreano);
    const ethAddressKor = walletKor.address;

    log.cyan(`Chave Privada ETH Coreano: ${chalk.green(walletKor.privateKey)}`);
    log.cyan(`Chave Pública ETH Coreano: ${chalk.green(walletKor.publicKey)}`);
    log.green(`Endereço ETH Coreano: ${ethAddressKor}`);

    await pause(">>> Ver Endereço Bitcoin (SegWit)");

    // ------------------------------------------------------------------------
    // 4. BITCOIN (BIP-84 - Native SegWit)
    // ------------------------------------------------------------------------
    log.step("4. Endereço Bitcoin (Native SegWit - Bech32)");
    log.cyan("Padrão: m/84'/0'/0'/0/0");

    // Derivação para Bitcoin
    const root = bip32.fromSeed(seed, network);
    const path = "m/84'/0'/0'/0/0";
    const child = root.derivePath(path);

    const { address: btcAddress } = bitcoin.payments.p2wpkh({
        pubkey: child.publicKey,
        network: network,
    });

    log.cyan(`Chave Privada BTC Inglês (WIF): ${chalk.green(child.toWIF())}`);
    log.cyan(`Chave Pública BTC Inglês (Hex): ${chalk.green(Buffer.from(child.publicKey).toString('hex'))}`);
    log.green(`Endereço BTC Inglês: ${btcAddress}`);


    const rootKor = bip32.fromSeed(seedCoreano, network);
    const childKor = rootKor.derivePath("m/84'/0'/0'/0/0");
    const { address: btcAddressKor } = bitcoin.payments.p2wpkh({
        pubkey: childKor.publicKey,
        network: network,
    });

    log.cyan(`Chave Privada BTC Coreano (WIF): ${chalk.green(childKor.toWIF())}`);
    log.cyan(`Chave Pública BTC Coreano (Hex): ${chalk.green(Buffer.from(childKor.publicKey).toString('hex'))}`);
    log.green(`Endereço BTC Coreano: ${btcAddressKor}`);

    await pause(">>> Ver Endereço Solana");

    // ------------------------------------------------------------------------
    // 5. SOLANA (Ed25519)
    // ------------------------------------------------------------------------
    log.step("5. Endereço Solana");
    log.cyan("Solana usa Ed25519, diferente de BTC/ETH (secp256k1).");
    log.cyan("Derivação comum: m/44'/501'/0'/0'");

    const derivePath = "m/44'/501'/0'/0'";
    const derivedSeed = ed25519.derivePath(derivePath, seed.toString('hex')).key;
    const keypair = Keypair.fromSeed(derivedSeed);

    log.cyan(`Chave Privada SOL Inglês (Base58): ${chalk.green(bs58.encode(keypair.secretKey))}`);
    log.cyan(`Chave Pública SOL Inglês (Base58): ${chalk.green(keypair.publicKey.toBase58())}`);
    log.green(`Endereço SOL Inglês: ${keypair.publicKey.toBase58()}`);

    const derivedSeedKor = ed25519.derivePath(derivePath, seedCoreano.toString('hex')).key;
    const keypairKor = Keypair.fromSeed(derivedSeedKor);

    log.cyan(`Chave Privada SOL Coreano (Base58): ${chalk.green(bs58.encode(keypairKor.secretKey))}`);
    log.cyan(`Chave Pública SOL Coreano (Base58): ${chalk.green(keypairKor.publicKey.toBase58())}`);
    log.green(`Endereço SOL Coreano: ${keypairKor.publicKey.toBase58()}`);

    log.separator();

    close();
}

main();