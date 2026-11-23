package com.subboostyt

import android.app.Activity
import android.content.Intent
import com.facebook.react.ReactPackage
import com.facebook.react.bridge.BaseActivityEventListener
import com.facebook.react.bridge.Promise
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.bridge.ReactContextBaseJavaModule
import com.facebook.react.bridge.ReactMethod
import com.facebook.react.bridge.UiThreadUtil
import com.facebook.react.uimanager.ViewManager
import com.google.android.gms.auth.api.identity.AuthorizationRequest
import com.google.android.gms.auth.api.identity.AuthorizationResult
import com.google.android.gms.auth.api.identity.Identity
import com.google.android.gms.common.api.Scope

class YouTubeAuthModule(private val context: ReactApplicationContext) :
    ReactContextBaseJavaModule(context) {

  private val scope = Scope("https://www.googleapis.com/auth/youtube.force-ssl")
  private val requestCode = 5841
  private var pending: Promise? = null
  private val activityListener = object : BaseActivityEventListener() {
    override fun onActivityResult(
        activity: Activity,
        requestCode: Int,
        resultCode: Int,
        data: Intent?,
    ) {
      if (requestCode != this@YouTubeAuthModule.requestCode) return
      val promise = pending ?: return

      if (resultCode != Activity.RESULT_OK) {
        pending = null
        promise.resolve(null)
        return
      }

      try {
        finish(Identity.getAuthorizationClient(activity).getAuthorizationResultFromIntent(data))
      } catch (error: Exception) {
        pending = null
        promise.reject("YOUTUBE_AUTH_FAILED", error)
      }
    }
  }

  init {
    context.addActivityEventListener(activityListener)
  }

  override fun getName() = "YouTubeAuth"

  @ReactMethod
  fun authorize(promise: Promise) {
    UiThreadUtil.runOnUiThread {
      val activity = context.currentActivity
      if (activity == null) {
        promise.reject("NO_ACTIVITY", "Open the app to connect YouTube.")
        return@runOnUiThread
      }
      if (pending != null) {
        promise.reject("AUTH_IN_PROGRESS", "YouTube authorization is already in progress.")
        return@runOnUiThread
      }

      pending = promise
      try {
        val request = AuthorizationRequest.builder().setRequestedScopes(listOf(scope)).build()
        Identity.getAuthorizationClient(activity).authorize(request)
            .addOnSuccessListener { result ->
              if (result.hasResolution()) {
                try {
                  val intent = checkNotNull(result.pendingIntent)
                  activity.startIntentSenderForResult(intent.intentSender, requestCode, null, 0, 0, 0)
                } catch (error: Exception) {
                  pending = null
                  promise.reject("YOUTUBE_AUTH_FAILED", error)
                }
              } else {
                finish(result)
              }
            }
            .addOnFailureListener { error ->
              pending = null
              promise.reject("YOUTUBE_AUTH_FAILED", error)
            }
      } catch (error: Exception) {
        pending = null
        promise.reject("YOUTUBE_AUTH_FAILED", error)
      }
    }
  }

  private fun finish(result: AuthorizationResult) {
    val promise = pending ?: return
    pending = null
    val token = result.accessToken
    if (token.isNullOrBlank() || scope.scopeUri !in result.grantedScopes) {
      promise.reject("YOUTUBE_SCOPE_REQUIRED", "Grant YouTube access to connect your channel.")
    } else {
      promise.resolve(token)
    }
  }

  override fun invalidate() {
    context.removeActivityEventListener(activityListener)
    super.invalidate()
  }
}

class YouTubeAuthPackage : ReactPackage {
  override fun createNativeModules(context: ReactApplicationContext) =
      listOf(YouTubeAuthModule(context))

  override fun createViewManagers(context: ReactApplicationContext) =
      emptyList<ViewManager<*, *>>()
}
