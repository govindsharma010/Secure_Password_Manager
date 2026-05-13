# Secure_Password_Manager
# 🛡️ CryptoVault: Zero-Knowledge Password Manager

A high-security, browser-based password manager built with **Vanilla JavaScript** and the **Web Crypto API**. This project demonstrates "Zero-Knowledge" architecture, ensuring that sensitive data is encrypted locally and never stored in plain text.

## 🚀 Key Features
*   **AES-GCM Encryption:** Uses industry-standard 256-bit encryption for all stored credentials.
*   **PBKDF2 Key Derivation:** Transforms your Master Password into a strong cryptographic key using 100,000 iterations.
*   **Secure Password Generator:** Generates high-entropy passwords using `window.crypto.getRandomValues()`.
*   **Local-First Storage:** Data is persisted in the browser's `localStorage` in an encrypted state.
*   **Clipboard Security:** Automatically clears the clipboard 30 seconds after copying a password.

## 🛠️ Tech Stack
*   **Frontend:** HTML5, CSS3 (Tailwind CSS)
*   **Logic:** Vanilla JavaScript (ES6 Modules)
*   **Security:** Web Crypto API (SubtleCrypto)

## 🔒 Security Architecture
This application follows a **Zero-Knowledge** protocol:
1. **Master Password:** Never stored. It is only used to derive the encryption key in-memory.
2. **Key Stretching:** We use PBKDF2 with a unique salt to protect against brute-force and rainbow table attacks.
3. **Encryption:** All data is encrypted using AES-GCM (Authenticated Encryption), providing both confidentiality and integrity.

## 📦 Installation & Setup
Since this is a client-side application, you can run it directly:
1. Clone the repository: `git clone https://github.com/YOUR_USERNAME/your-repo-name.git`
2. Open `index.html` in any modern web browser.
