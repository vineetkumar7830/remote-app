package com.application

import android.content.ComponentName
import android.content.Context
import android.content.Intent
import android.content.ServiceConnection
import android.os.IBinder
import com.facebook.react.bridge.*
import com.facebook.react.modules.core.DeviceEventManagerModule
import android.util.DisplayMetrics
import android.view.WindowManager

class ScreenCaptureModule(reactContext: ReactApplicationContext) : ReactContextBaseJavaModule(reactContext) {

    private var screenCaptureService: ScreenCaptureService? = null
    private var isBound = false

    private val connection = object : ServiceConnection {
        override fun onServiceConnected(className: ComponentName, service: IBinder) {
            val binder = service as ScreenCaptureService.LocalBinder
            val s = binder.getService()
            screenCaptureService = s
            isBound = true
            
            // Set callback to emit events to JS
            s.setScreenshotCallback { base64 ->
                val params = Arguments.createMap()
                params.putString("image", base64)
                reactApplicationContext
                    .getJSModule(DeviceEventManagerModule.RCTDeviceEventEmitter::class.java)
                    .emit("onScreenshot", params)
            }
        }

        override fun onServiceDisconnected(arg0: ComponentName) {
            isBound = false
            screenCaptureService = null
        }
    }

    override fun getName(): String = "ScreenCaptureModule"

    @ReactMethod
    fun startCapture() {
        val intent = Intent(reactApplicationContext, ScreenCaptureActivity::class.java)
        intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
        reactApplicationContext.startActivity(intent)
        
        // Bind to service
        val serviceIntent = Intent(reactApplicationContext, ScreenCaptureService::class.java)
        reactApplicationContext.bindService(serviceIntent, connection, Context.BIND_AUTO_CREATE)
    }

    @ReactMethod
    fun stopCapture() {
        if (isBound) {
            reactApplicationContext.unbindService(connection)
            isBound = false
        }
        val intent = Intent(reactApplicationContext, ScreenCaptureService::class.java)
        reactApplicationContext.stopService(intent)
    }

    @ReactMethod
    fun getScreenshot(promise: Promise) {
        try {
            val base64 = screenCaptureService?.captureScreenshot()
            if (base64 != null) {
                promise.resolve(base64)
            } else {
                promise.reject("ERROR", "Service not ready or capture failed")
            }
        } catch (e: Exception) {
            promise.reject("CRASH_PREVENTED", e.message)
        }
    }

    @ReactMethod
    fun injectTouch(xPercent: Float, yPercent: Float, type: String, extraXPercent: Float = 0f, extraYPercent: Float = 0f) {
        val service = RemoteControlService.getInstance() ?: return
        
        val windowManager = reactApplicationContext.getSystemService(Context.WINDOW_SERVICE) as WindowManager
        val metrics = DisplayMetrics()
        windowManager.defaultDisplay.getRealMetrics(metrics)
        
        val x = (xPercent / 100) * metrics.widthPixels
        val y = (yPercent / 100) * metrics.heightPixels
        
        when (type) {
            "click" -> service.tap(x, y)
            "double_tap" -> {
                service.tap(x, y)
                service.tap(x, y)
            }
            "long_press" -> {
                val path = android.graphics.Path()
                path.moveTo(x, y)
                val gestureBuilder = android.accessibilityservice.GestureDescription.Builder()
                gestureBuilder.addStroke(android.accessibilityservice.GestureDescription.StrokeDescription(path, 0, 800))
                service.dispatchGesture(gestureBuilder.build(), null, null)
            }
            "drag", "swipe" -> {
                val ex = (extraXPercent / 100) * metrics.widthPixels
                val ey = (extraYPercent / 100) * metrics.heightPixels
                service.swipe(x, y, ex, ey, 500)
            }
        }
    }

    @ReactMethod
    fun isAccessibilityEnabled(promise: Promise) {
        val service = RemoteControlService.getInstance()
        promise.resolve(service != null)
    }

    @ReactMethod
    fun openAccessibilitySettings() {
        val intent = Intent(android.provider.Settings.ACTION_ACCESSIBILITY_SETTINGS)
        intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
        reactApplicationContext.startActivity(intent)
    }

    @ReactMethod
    fun requestBatteryOptimizationExemption() {
        if (android.os.Build.VERSION.SDK_INT >= android.os.Build.VERSION_CODES.M) {
            val intent = Intent(android.provider.Settings.ACTION_REQUEST_IGNORE_BATTERY_OPTIMIZATIONS)
            intent.data = android.net.Uri.parse("package:" + reactApplicationContext.packageName)
            intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
            try {
                reactApplicationContext.startActivity(intent)
            } catch (e: Exception) {
                // FALLBACK if ACTION_REQUEST_IGNORE_BATTERY_OPTIMIZATIONS is not available
                val settingsIntent = Intent(android.provider.Settings.ACTION_IGNORE_BATTERY_OPTIMIZATION_SETTINGS)
                settingsIntent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
                reactApplicationContext.startActivity(settingsIntent)
            }
        }
    }
}
