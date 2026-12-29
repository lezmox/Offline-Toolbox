import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const MAGIC = Buffer.from('OTV1'); // Offline Toolbox Vault v1
const SCRYPT_PARAMS = { N: 16384, r: 8, p: 1, maxmem: 64 * 1024 * 1024 };

export class EncryptedVault {
  constructor(vaultDir) {
    this.vaultDir = vaultDir;
    this.metaPath = path.join(vaultDir, 'vault.meta.json');
    this.key = null;
    this.unlockedAt = null;
    fs.mkdirSync(vaultDir, { recursive: true });
  }

  isInitialized() {
    return fs.existsSync(this.metaPath);
  }

  isUnlocked() {
    return this.key !== null;
  }

  getStatus() {
    const items = this.isUnlocked() ? this.listItems() : [];
    const encryptedFiles = fs.existsSync(this.vaultDir)
      ? fs.readdirSync(this.vaultDir).filter((f) => f.endsWith('.otv')).length
      : 0;
    return {
      initialized: this.isInitialized(),
      unlocked: this.isUnlocked(),
      unlockedAt: this.unlockedAt,
      itemCount: encryptedFiles,
      items,
      algorithm: 'AES-256-GCM + scrypt',
    };
  }

  deriveKey(password, salt) {
    return crypto.scryptSync(password, salt, 32, SCRYPT_PARAMS);
  }

  encryptBuffer(plainBuf, key = this.key) {
    if (!key) throw new Error('Vault is locked');
    const iv = crypto.randomBytes(12);
    const cipher = crypto.createCipheriv('aes-256-gcm', key, iv);
    const ciphertext = Buffer.concat([cipher.update(plainBuf), cipher.final()]);
    const tag = cipher.getAuthTag();
    return Buffer.concat([MAGIC, iv, tag, ciphertext]);
  }

  decryptBuffer(encBuf, key = this.key) {
    if (!key) throw new Error('Vault is locked');
    if (encBuf.length < 4 + 12 + 16) throw new Error('Corrupted vault entry');
    if (!encBuf.subarray(0, 4).equals(MAGIC)) throw new Error('Invalid vault file header');
    const iv = encBuf.subarray(4, 16);
    const tag = encBuf.subarray(16, 32);
    const ciphertext = encBuf.subarray(32);
    const decipher = crypto.createDecipheriv('aes-256-gcm', key, iv);
    decipher.setAuthTag(tag);
    return Buffer.concat([decipher.update(ciphertext), decipher.final()]);
  }

  init(password) {
    if (!password || password.length < 6) {
      throw new Error('Passphrase must be at least 6 characters.');
    }
    if (this.isInitialized()) {
      throw new Error('Vault is already initialized. Unlock it with your passphrase.');
    }
    const salt = crypto.randomBytes(32);
    const key = this.deriveKey(password, salt);
    const verifier = this.encryptBuffer(Buffer.from('OFFLINE-TOOLBOX-VAULT-VERIFIED'), key);
    const meta = {
      version: 1,
      algorithm: 'aes-256-gcm',
      kdf: 'scrypt',
      salt: salt.toString('base64'),
      verifier: verifier.toString('base64'),
      createdAt: new Date().toISOString(),
    };
    fs.writeFileSync(this.metaPath, JSON.stringify(meta, null, 2), 'utf8');
    this.key = key;
    this.unlockedAt = new Date().toISOString();
    return this.getStatus();
  }

  unlock(password) {
    if (!this.isInitialized()) {
      throw new Error('Vault has not been initialized yet.');
    }
    const meta = JSON.parse(fs.readFileSync(this.metaPath, 'utf8'));
    const salt = Buffer.from(meta.salt, 'base64');
    const candidateKey = this.deriveKey(password, salt);
    try {
      const check = this.decryptBuffer(Buffer.from(meta.verifier, 'base64'), candidateKey);
      if (check.toString('utf8') !== 'OFFLINE-TOOLBOX-VAULT-VERIFIED') {
        throw new Error('Invalid passphrase');
      }
    } catch {
      throw new Error('Incorrect vault passphrase.');
    }
    this.key = candidateKey;
    this.unlockedAt = new Date().toISOString();
    return this.getStatus();
  }

  lock() {
    if (this.key) {
      this.key.fill(0);
      this.key = null;
    }
    this.unlockedAt = null;
    return this.getStatus();
  }

  changePassword(currentPassword, newPassword) {
    if (!this.isInitialized()) {
      throw new Error('Vault has not been initialized yet.');
    }
    if (!currentPassword || typeof currentPassword !== 'string') {
      throw new Error('Current passphrase is required.');
    }
    if (!newPassword || typeof newPassword !== 'string' || newPassword.length < 6) {
      throw new Error('New passphrase must be at least 6 characters.');
    }

    const meta = JSON.parse(fs.readFileSync(this.metaPath, 'utf8'));
    const oldSalt = Buffer.from(meta.salt, 'base64');
    const oldKey = this.deriveKey(currentPassword, oldSalt);

    try {
      const check = this.decryptBuffer(Buffer.from(meta.verifier, 'base64'), oldKey);
      if (check.toString('utf8') !== 'OFFLINE-TOOLBOX-VAULT-VERIFIED') {
        throw new Error('Invalid passphrase');
      }
    } catch {
      oldKey.fill(0);
      throw new Error('Current vault passphrase is incorrect.');
    }

    const newSalt = crypto.randomBytes(32);
    const newKey = this.deriveKey(newPassword, newSalt);
    const otvFiles = fs.readdirSync(this.vaultDir).filter((f) => f.endsWith('.otv'));
    const staged = [];

    try {
      for (const file of otvFiles) {
        const targetPath = path.join(this.vaultDir, file);
        const raw = fs.readFileSync(targetPath);
        const plain = this.decryptBuffer(raw, oldKey);
        // Sanity-check payload structure before committing re-encrypted file
        JSON.parse(plain.toString('utf8'));
        const reenc = this.encryptBuffer(plain, newKey);
        const tmpPath = `${targetPath}.rekey.${process.pid}.tmp`;
        fs.writeFileSync(tmpPath, reenc);
        staged.push({ tmpPath, targetPath });
      }

      const newVerifier = this.encryptBuffer(Buffer.from('OFFLINE-TOOLBOX-VAULT-VERIFIED'), newKey);
      const nextMeta = {
        ...meta,
        version: meta.version || 1,
        algorithm: 'aes-256-gcm',
        kdf: 'scrypt',
        salt: newSalt.toString('base64'),
        verifier: newVerifier.toString('base64'),
        rotatedAt: new Date().toISOString(),
      };
      const metaTmpPath = `${this.metaPath}.rekey.${process.pid}.tmp`;
      fs.writeFileSync(metaTmpPath, JSON.stringify(nextMeta, null, 2), 'utf8');
      staged.push({ tmpPath: metaTmpPath, targetPath: this.metaPath });

      // Commit staged files atomically (meta last so old key stays valid if any earlier rename fails)
      for (const { tmpPath, targetPath } of staged) {
        fs.renameSync(tmpPath, targetPath);
      }
    } catch (err) {
      for (const { tmpPath } of staged) {
        try {
          if (fs.existsSync(tmpPath)) fs.unlinkSync(tmpPath);
        } catch {
          // best-effort cleanup
        }
      }
      oldKey.fill(0);
      newKey.fill(0);
      throw new Error(`Failed to re-encrypt vault: ${err.message}`);
    }

    oldKey.fill(0);
    if (this.key && this.key !== newKey) {
      this.key.fill(0);
    }
    this.key = newKey;
    this.unlockedAt = new Date().toISOString();

    return {
      ...this.getStatus(),
      reencryptedCount: otvFiles.length,
    };
  }

  listItems() {
    if (!this.isUnlocked()) throw new Error('Vault is locked');
    const files = fs.readdirSync(this.vaultDir).filter((f) => f.endsWith('.otv'));
    const items = [];
    for (const f of files) {
      try {
        const raw = fs.readFileSync(path.join(this.vaultDir, f));
        const dec = this.decryptBuffer(raw);
        const payload = JSON.parse(dec.toString('utf8'));
        items.push({
          id: payload.id,
          kind: payload.kind,
          name: payload.name,
          mimeType: payload.mimeType || 'text/plain',
          size: payload.size || 0,
          createdAt: payload.createdAt,
          updatedAt: payload.updatedAt || payload.createdAt,
        });
      } catch {
        // skip unreadable item
      }
    }
    return items.sort((a, b) => (b.updatedAt || '').localeCompare(a.updatedAt || ''));
  }

  saveItem({ id, kind = 'note', name, contentBase64, text, mimeType = 'text/plain' }) {
    if (!this.isUnlocked()) throw new Error('Vault is locked');
    if (!name || !name.trim()) throw new Error('Item name is required');
    const itemId = id
      ? path.basename(String(id)).replace(/[^a-zA-Z0-9_-]/g, '') || crypto.randomUUID()
      : crypto.randomUUID();
    const dataBuf = contentBase64
      ? Buffer.from(contentBase64, 'base64')
      : Buffer.from(text || '', 'utf8');
    const now = new Date().toISOString();
    const targetPath = path.join(this.vaultDir, `${itemId}.otv`);
    let createdAt = now;
    if (fs.existsSync(targetPath)) {
      try {
        const existing = JSON.parse(this.decryptBuffer(fs.readFileSync(targetPath)).toString('utf8'));
        if (existing?.createdAt) createdAt = existing.createdAt;
      } catch {
        // overwrite with current timestamp if unreadable
      }
    }
    const payload = {
      id: itemId,
      kind,
      name: name.trim(),
      mimeType,
      size: dataBuf.length,
      dataBase64: dataBuf.toString('base64'),
      createdAt,
      updatedAt: now,
    };
    const enc = this.encryptBuffer(Buffer.from(JSON.stringify(payload), 'utf8'));
    const tmpPath = `${targetPath}.save.${process.pid}.tmp`;
    fs.writeFileSync(tmpPath, enc);
    fs.renameSync(tmpPath, targetPath);
    return {
      id: payload.id,
      kind: payload.kind,
      name: payload.name,
      mimeType: payload.mimeType,
      size: payload.size,
      createdAt: payload.createdAt,
      updatedAt: payload.updatedAt,
    };
  }

  getItem(id) {
    if (!this.isUnlocked()) throw new Error('Vault is locked');
    const safeId = path.basename(id).replace(/[^a-zA-Z0-9_-]/g, '');
    const filePath = path.join(this.vaultDir, `${safeId}.otv`);
    if (!fs.existsSync(filePath)) throw new Error('Vault item not found');
    const dec = this.decryptBuffer(fs.readFileSync(filePath));
    const payload = JSON.parse(dec.toString('utf8'));
    if (payload.kind === 'note') {
      payload.text = Buffer.from(payload.dataBase64, 'base64').toString('utf8');
    }
    return payload;
  }

  deleteItem(id) {
    if (!this.isUnlocked()) throw new Error('Vault is locked');
    const safeId = path.basename(id).replace(/[^a-zA-Z0-9_-]/g, '');
    const filePath = path.join(this.vaultDir, `${safeId}.otv`);
    if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
    return { deleted: true, id: safeId };
  }
}
