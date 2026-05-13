import { deriveKey, encryptData, decryptData } from './crypto-module.js';

let VAULT_KEY = null;
let VAULT_DATA = [];

// DOM Elements
const unlockBtn = document.getElementById('unlock-btn');
const masterInput = document.getElementById('master-password');
const loginScreen = document.getElementById('login-screen');
const dashboard = document.getElementById('dashboard');
const vaultList = document.getElementById('vault-list');

// Unlock Function
unlockBtn.addEventListener('click', async () => {
    const pwd = masterInput.value;
    if (pwd.length < 8) return alert("Master password too short!");

    // For simplicity, we use a fixed salt for now. In a pro app, you'd store this.
    const salt = new TextEncoder().encode("static-salt-123"); 
    VAULT_KEY = await deriveKey(pwd, salt);

    // Try to load existing data
    const saved = localStorage.getItem('encrypted_vault');
    if (saved) {
        const { ciphertext, iv } = JSON.parse(saved);
        // Convert stored arrays back to BufferSource
        const ctBuffer = new Uint8Array(Object.values(ciphertext)).buffer;
        const ivBuffer = new Uint8Array(Object.values(iv));
        
        const decrypted = await decryptData(ctBuffer, VAULT_KEY, ivBuffer);
        if (decrypted) {
            VAULT_DATA = decrypted;
            renderVault();
        } else {
            return alert("Invalid Master Password!");
        }
    }

    loginScreen.classList.add('hidden');
    dashboard.classList.remove('hidden');
});

// UI Rendering
function renderVault() {
    vaultList.innerHTML = VAULT_DATA.map((item, index) => `
        <div class="bg-zinc-900 border border-zinc-800 p-5 rounded-xl">
            <h4 class="font-bold text-indigo-400 text-lg">${item.site}</h4>
            <p class="text-zinc-500 text-sm mb-4">${item.user}</p>
            <button onclick="navigator.clipboard.writeText('${item.pass}')" 
                class="w-full bg-zinc-800 py-2 rounded text-xs hover:bg-zinc-700 transition-all">
                Copy Password
            </button>
        </div>
    `).join('');
}