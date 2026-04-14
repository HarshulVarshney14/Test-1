import CryptoJS from 'crypto-js';

// React App environment variables must be prefixed with REACT_APP_
const ALGO = process.env.REACT_APP_ALGO || 'aes-256-cbc';
const SALT = process.env.REACT_APP_SALT || ''; 
const DIGEST = process.env.REACT_APP_DIGEST || 'sha256';
const SECRET_KEY = process.env.REACT_APP_SECRET_KEY || '';

// Generate the encryption key using PBKDF2
const key = CryptoJS.PBKDF2(
    SECRET_KEY,
    SALT,
    {
        keySize: 256 / 32,
        iterations: 65536,
        hasher: CryptoJS.algo.SHA256 // Defaulting to SHA256 as it's standard for 256-bit keys
    }
);

// Initialization vector (IV) for AES - 16 bytes of zeros
const iv = CryptoJS.enc.Hex.parse('00000000000000000000000000000000');

/**
 * Encrypts the given plain text using AES encryption.
 * @param plainText - The plain text to encrypt.
 * @returns The encrypted text in base64 format.
 */
export function encryptData(
    plainText: string | null | undefined
): string | undefined {
    if (plainText) {
        const encrypted = CryptoJS.AES.encrypt(plainText, key, {
            iv: iv,
            mode: CryptoJS.mode.CBC,
            padding: CryptoJS.pad.Pkcs7
        });
        return encrypted.toString(); // returns base64 by default
    }
    return undefined;
}

/**
 * Decrypts the given encrypted text using AES decryption.
 * @param strToDecrypt - The encrypted text in base64 format.
 * @returns The decrypted plain text.
 */
export function decryptData(strToDecrypt: string | null | undefined): string {
    if (!strToDecrypt) return "";
    
    try {
        const decrypted = CryptoJS.AES.decrypt(strToDecrypt, key, {
            iv: iv,
            mode: CryptoJS.mode.CBC,
            padding: CryptoJS.pad.Pkcs7
        });
        
        const result = decrypted.toString(CryptoJS.enc.Utf8);
        
        // If result is empty, the decryption failed (wrong key or not encrypted)
        if (!result) {
            console.warn("Decryption produced empty result - possibly not encrypted data");
            // Return the original string as it might be plain text
            return strToDecrypt;
        }
        
        return result;
    } catch (error) {
        console.error("Decryption failed:", error);
        // Return the original value as it might be plain text
        return strToDecrypt;
    }
}
