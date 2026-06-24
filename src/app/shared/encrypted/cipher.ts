import { Injectable } from '@angular/core';
import * as CryptoJs from 'crypto-js';

@Injectable({
  providedIn: 'root',
})
export abstract class CipherService {
  key: string = '128-bit_password';

  constructor() {}

  Encrypted(words: string): string {
    try {
      let wordsBytes = CryptoJs.enc.Utf8.parse(words);
      let keyBytes = CryptoJs.enc.Utf8.parse(this.key);
      let iv = CryptoJs.lib.WordArray.random(16);
      let encrypt = CryptoJs.AES.encrypt(wordsBytes, keyBytes, {
        iv: iv,
        mode: CryptoJs.mode.CBC,
        padding: CryptoJs.pad.Pkcs7,
      });
      let iv1 = CryptoJs.lib.WordArray.create(iv.words.slice(0, 2));
      let iv2 = CryptoJs.lib.WordArray.create(iv.words.slice(2, iv.sigBytes));
      let wordByte = CryptoJs.lib.WordArray.create(encrypt.ciphertext.words);
      let wordsEncrypted = iv1.concat(wordByte.concat(iv2));
      return CryptoJs.enc.Base64.stringify(wordsEncrypted);
    } catch (error) {
      throw error;
    }
  }

  Decrypted(encryted: string): string {
    try {
      let data = CryptoJs.enc.Base64.parse(encryted);
      let iv1 = CryptoJs.lib.WordArray.create(data.words.slice(0, 2));
      let iv2 = CryptoJs.lib.WordArray.create(data.words.slice(-2, data.sigBytes));
      let iv = iv1.concat(iv2);
      let ciphertext = CryptoJs.lib.WordArray.create(data.words.slice(2, -2));
      let keyBytes = CryptoJs.enc.Utf8.parse(this.key);
      let decrypted = CryptoJs.AES.decrypt(
        CryptoJs.lib.CipherParams.create({
          ciphertext: ciphertext,
        }),
        keyBytes,
        {
          iv: iv,
          mode: CryptoJs.mode.CBC,
          padding: CryptoJs.pad.Pkcs7,
        },
      );
      return decrypted.toString(CryptoJs.enc.Utf8);
    } catch (error) {
      throw error;
    }
  }
}
