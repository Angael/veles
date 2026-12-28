package me.widacki.veles.googlesignin

import android.util.Base64
import androidx.credentials.CredentialManager
import androidx.credentials.GetCredentialRequest
import androidx.credentials.exceptions.GetCredentialCancellationException
import androidx.credentials.exceptions.GetCredentialException
import com.google.android.libraries.identity.googleid.GetSignInWithGoogleOption
import com.google.android.libraries.identity.googleid.GoogleIdTokenCredential
import expo.modules.kotlin.exception.CodedException
import expo.modules.kotlin.functions.Coroutine
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition
import java.security.SecureRandom

/**
 * Shows the Android dialog that picks a Google account. Returns an ID token for the web server.
 * The server checks that the token has the same nonce, so an old token cannot be used again.
 */
class GoogleSignInModule : Module() {
  override fun definition() = ModuleDefinition {
    Name("VelesGoogleSignIn")

    AsyncFunction("signIn") Coroutine { serverClientId: String ->
      val activity = appContext.throwingActivity
      val nonce = createNonce()
      val option = GetSignInWithGoogleOption.Builder(serverClientId).setNonce(nonce).build()
      val request = GetCredentialRequest.Builder().addCredentialOption(option).build()

      val credential = try {
        CredentialManager.create(activity).getCredential(activity, request).credential
      } catch (error: GetCredentialCancellationException) {
        // Google also uses this type for some setup errors, so the message stays visible in the app.
        throw CodedException("ERR_SIGN_IN_CANCELLED", error.message ?: "Cancelled", error)
      } catch (error: GetCredentialException) {
        throw CodedException("ERR_SIGN_IN_FAILED", "${error.type}: ${error.message}", error)
      }

      val token = GoogleIdTokenCredential.createFrom(credential.data).idToken
      return@Coroutine mapOf("nonce" to nonce, "token" to token)
    }
  }

  private fun createNonce(): String {
    val bytes = ByteArray(32).also { SecureRandom().nextBytes(it) }
    return Base64.encodeToString(bytes, Base64.NO_WRAP or Base64.URL_SAFE or Base64.NO_PADDING)
  }
}
