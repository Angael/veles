package me.widacki.veles.diarycrypto

import android.util.Base64
import expo.modules.kotlin.exception.CodedException
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition
import java.security.GeneralSecurityException
import java.security.SecureRandom
import javax.crypto.Cipher
import javax.crypto.Mac
import javax.crypto.spec.GCMParameterSpec
import javax.crypto.spec.SecretKeySpec

/**
 * The parts of WebCrypto that the diary needs, with the same results as in a browser. All binary
 * values are Base64 strings. JavaScript on the phone is far too slow for 600 000 key rounds.
 */
class DiaryCryptoModule : Module() {
  override fun definition() = ModuleDefinition {
    Name("VelesDiaryCrypto")

    Function("randomBytes") { length: Int ->
      encode(ByteArray(length).also { SecureRandom().nextBytes(it) })
    }

    /** PBKDF2-HMAC-SHA256 with a 256-bit result. The passphrase is used as UTF-8, as in WebCrypto. */
    AsyncFunction("deriveKey") { passphrase: String, salt: String, iterations: Int ->
      encode(pbkdf2(passphrase.toByteArray(Charsets.UTF_8), decode(salt), iterations))
    }

    /** AES-256-GCM; the 16-byte tag is at the end of the result. */
    AsyncFunction("encrypt") { key: String, iv: String, plain: String, additionalData: String ->
      encode(aesGcm(Cipher.ENCRYPT_MODE, key, iv, plain, additionalData))
    }

    AsyncFunction("decrypt") { key: String, iv: String, data: String, additionalData: String ->
      try {
        encode(aesGcm(Cipher.DECRYPT_MODE, key, iv, data, additionalData))
      } catch (error: GeneralSecurityException) {
        throw CodedException("ERR_DECRYPT", "Wrong key or damaged data", error)
      }
    }

    // Text versions, so entries do not cross to JavaScript as Base64 and back.
    AsyncFunction("encryptText") { key: String, iv: String, text: String, additionalData: String ->
      encode(aesGcm(Cipher.ENCRYPT_MODE, key, iv, encode(text.toByteArray(Charsets.UTF_8)), encode(additionalData.toByteArray(Charsets.UTF_8))))
    }

    AsyncFunction("decryptText") { key: String, iv: String, data: String, additionalData: String ->
      try {
        String(
          aesGcm(Cipher.DECRYPT_MODE, key, iv, data, encode(additionalData.toByteArray(Charsets.UTF_8))),
          Charsets.UTF_8,
        )
      } catch (error: GeneralSecurityException) {
        throw CodedException("ERR_DECRYPT", "Wrong key or damaged data", error)
      }
    }
  }

  private fun aesGcm(mode: Int, key: String, iv: String, data: String, additionalData: String): ByteArray {
    val cipher = Cipher.getInstance("AES/GCM/NoPadding")
    cipher.init(mode, SecretKeySpec(decode(key), "AES"), GCMParameterSpec(128, decode(iv)))
    val additional = decode(additionalData)
    if (additional.isNotEmpty()) cipher.updateAAD(additional)
    return cipher.doFinal(decode(data))
  }

  /** Own loop for the one 32-byte block: Java's PBKDF2 does not promise UTF-8 passwords. */
  private fun pbkdf2(password: ByteArray, salt: ByteArray, iterations: Int): ByteArray {
    val mac = Mac.getInstance("HmacSHA256")
    mac.init(SecretKeySpec(password, "HmacSHA256"))
    mac.update(salt)
    var block = mac.doFinal(byteArrayOf(0, 0, 0, 1))
    val result = block.copyOf()
    repeat(iterations - 1) {
      block = mac.doFinal(block)
      for (index in result.indices) {
        result[index] = (result[index].toInt() xor block[index].toInt()).toByte()
      }
    }
    return result
  }

  private fun encode(bytes: ByteArray) = Base64.encodeToString(bytes, Base64.NO_WRAP)

  private fun decode(value: String) = Base64.decode(value, Base64.NO_WRAP)
}
