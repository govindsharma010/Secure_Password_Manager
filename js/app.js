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

// --- New Functionality: 

const modal = document.getElementById('modal');
const openAddBtn = document.getElementById('open-add-modal');
const closeModalBtn = document.getElementById('close-modal');
const saveVaultBtn = document.getElementById('save-vault');
const genPassBtn = document.getElementById('gen-pass');

// Modal Toggles
openAddBtn.addEventListener('click', () => modal.classList.remove('hidden'));
closeModalBtn.addEventListener('click', () => modal.classList.add('hidden'));

// Password Generator (Uses cryptographically strong random values)
genPassBtn.addEventListener('click', () => {
    const charset = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%^&*()_+";
    let retVal = "";
    const randomValues = new Uint32Array(16);
    window.crypto.getRandomValues(randomValues);
    for (let i = 0; i < 16; i++) {
        retVal += charset.charAt(randomValues[i] % charset.length);
    }
    document.getElementById('site-pass').value = retVal;
});

// Save Encrypted Entry
saveVaultBtn.addEventListener('click', async () => {
    const newItem = {
        site: document.getElementById('site-name').value,
        user: document.getElementById('site-user').value,
        pass: document.getElementById('site-pass').value
    };

    if (!newItem.site || !newItem.pass) return alert("Fill in Site and Password");

    // Add to local state
    VAULT_DATA.push(newItem);

    // Encrypt the entire vault
    const { ciphertext, iv } = await encryptData(VAULT_DATA, VAULT_KEY);

    // Save to LocalStorage (Converting Buffers to Arrays for JSON storage)
    const storageObj = {
        ciphertext: Array.from(new Uint8Array(ciphertext)),
        iv: Array.from(iv)
    };
    
    localStorage.setItem('encrypted_vault', JSON.stringify(storageObj));

    // Refresh UI
    renderVault();
    modal.classList.add('hidden');
    
    // Clear inputs
    document.getElementById('site-name').value = '';
    document.getElementById('site-user').value = '';
    document.getElementById('site-pass').value = '';
});