// utils/pkce.ts

// Generate a random string for code_verifier
export function generateRandomString(length: number = 64): string {
  const charset =
    "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-._~";
  let result = "";
  const array = new Uint8Array(length);
  window.crypto.getRandomValues(array);
  array.forEach((c) => (result += charset[c % charset.length]));
  return result;
}

// Convert ArrayBuffer to Base64URL string
function base64UrlEncode(buffer: ArrayBuffer): string {
  return btoa(String.fromCharCode(...new Uint8Array(buffer)))
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");
}

// Create SHA256 hash of the code_verifier
export async function generateSha256Base64Url(
  verifier: string,
): Promise<string> {
  const encoder = new TextEncoder();
  const data = encoder.encode(verifier);
  const digest = await window.crypto.subtle.digest("SHA-256", data);
  return base64UrlEncode(digest);
}
