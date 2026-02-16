// Supressão de warnings experimentais/depreciação para aula limpa
process.noDeprecation = true;

const bip39 = require('bip39');
const readline = require('readline');
const { ethers } = require("ethers");
const bitcoin = require('bitcoinjs-lib');
const { ECPairFactory } = require('ecpair');
const tinysecp = require('tiny-secp256k1');
const { Keypair } = require('@solana/web3.js');
const ed25519 = require('ed25519-hd-key');
const chalk = require('chalk');
const { BIP32Factory } = require('bip32');
const bs58 = require('bs58').default || require('bs58');

// Bitcoin Network (Testnet by default for safety, but Mainnet for addresses)
// Let's use Mainnet for address demonstration as requested in courses usually
const network = bitcoin.networks.bitcoin;

const ECPair = ECPairFactory(tinysecp);
const bip32 = BIP32Factory(tinysecp);

// Interface de leitura para o terminal
const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
});

/**
 * Função de pausa
 * @param {string} mensagem 
 */
function pause(mensagem = "Pressione ENTER para continuar...") {
    return new Promise((resolve) => {
        console.log(`\n${chalk.bgYellow.black(" PAUSA ")} ${chalk.yellow(mensagem)}`);
        rl.question('', () => {
            resolve();
        });
    });
}

/**
 * Função de pergunta
 * @param {string} question 
 */
function ask(question) {
    return new Promise((resolve) => {
        rl.question(chalk.yellow(question) + " ", (answer) => {
            resolve(answer);
        });
    });
}

// Helpers de Log e Formatação com Chalk
const log = {
    green: (text) => console.log(chalk.green(text)),
    cyan: (text) => console.log(chalk.cyan(text)),
    yellow: (text) => console.log(chalk.yellow(text)),
    red: (text) => console.log(chalk.red(text)),
    magenta: (text) => console.log(chalk.magenta(text)),
    blue: (text) => console.log(chalk.blue(text)),

    separator: () => console.log(chalk.gray("-----------------------------------------------------------------")),

    header: (text) => {
        console.log("\n" + chalk.bgBlue.black.bold("================================================================="));
        console.log(chalk.bgBlue.black.bold(`   ${text.padEnd(60)}   `));
        console.log(chalk.bgBlue.black.bold("=================================================================\n"));
    },

    step: (title) => {
        console.log("\n" + chalk.bold.underline(title));
    },

    clear: () => console.clear(),

    printTable: (words) => {
        const indexWidth = 7; // " Palavra " length is 7, " # " can be small
        const maxWordLength = Math.max(...words.map(w => w.length), "Palavra".length);
        const wordWidth = maxWordLength + 2; // Padding

        // Borders
        const top = `┌${"─".repeat(indexWidth)}┬${"─".repeat(wordWidth)}┐`;
        const middle = `├${"─".repeat(indexWidth)}┼${"─".repeat(wordWidth)}┤`;
        const bottom = `└${"─".repeat(indexWidth)}┴${"─".repeat(wordWidth)}┘`;

        console.log(top);
        console.log(`│ ${"Index".padEnd(indexWidth - 2)} │ ${"Palavra".padEnd(wordWidth - 2)} │`);
        console.log(middle);

        words.forEach((word, i) => {
            const isLast = i === words.length - 1;
            const displayWord = isLast ? chalk.yellow(word) : word;
            // padEnd considers ansi codes in length, so we must calculate padding manually for the colored word
            const padding = " ".repeat(wordWidth - 2 - word.length);

            const idxStr = (i + 1).toString().padEnd(indexWidth - 2);

            console.log(`│ ${idxStr} │ ${displayWord}${padding} │`);
        });

        console.log(bottom);
    }
};

function close() {
    rl.close();
    process.exit(0);
}

module.exports = {
    bip39,
    ethers,
    bitcoin,
    network,
    ECPair,
    bip32,
    Keypair,
    ed25519,
    pause,
    log,
    close,
    chalk,
    bs58,
    ask
};
