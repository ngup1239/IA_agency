import { randomBytes, scryptSync } from "node:crypto";
import { stdin, stdout } from "node:process";

function readHidden(prompt) {
  return new Promise((resolve, reject) => {
    if (!stdin.isTTY || typeof stdin.setRawMode !== "function") {
      reject(new Error("Run this script in an interactive terminal so the password is not echoed."));
      return;
    }

    let password = "";
    stdout.write(prompt);
    stdin.setRawMode(true);
    stdin.resume();
    stdin.setEncoding("utf8");

    function finish(error) {
      stdin.setRawMode(false);
      stdin.pause();
      stdin.removeListener("data", onInput);
      stdout.write("\n");
      if (error) reject(error);
      else resolve(password);
    }

    function onInput(character) {
      if (character === "\u0003") return finish(new Error("Password generation cancelled."));
      if (character === "\r" || character === "\n") return finish();
      if (character === "\u007f" || character === "\b") {
        password = password.slice(0, -1);
        return;
      }
      password += character;
    }

    stdin.on("data", onInput);
  });
}

let password;
try {
  password = await readHidden("Admin password (minimum 14 characters): ");
} catch (error) {
  console.error(error instanceof Error ? error.message : "Could not read password.");
  process.exit(1);
}

if (password.length < 14) {
  console.error("Password must be at least 14 characters.");
  process.exit(1);
}

const salt = randomBytes(16).toString("base64url");
const hash = scryptSync(password, salt, 64).toString("base64url");
console.log(`ADMIN_PASSWORD_HASH=scrypt:${salt}:${hash}`);
