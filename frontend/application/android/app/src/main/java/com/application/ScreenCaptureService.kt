package com.application

import android.app.*
import android.content.Context
import android.content.Intent
import android.graphics.Bitmap
import android.graphics.PixelFormat
import android.hardware.display.DisplayManager
import android.hardware.display.VirtualDisplay
import android.media.ImageReader
import android.media.projection.MediaProjection
import android.media.projection.MediaProjectionManager
import android.os.Binder
import android.os.Build
import android.os.IBinder
import android.util.DisplayMetrics
import android.view.WindowManager
import androidx.core.app.NotificationCompat
import java.io.ByteArrayOutputStream
import android.util.Base64
import android.util.Log

class ScreenCaptureService : Service() {

    private var mediaProjection: MediaProjection? = null
    private var virtualDisplay: VirtualDisplay? = null
    private var imageReader: ImageReader? = null
    private val binder = LocalBinder()
    private var isCapturing = false
    private var screenshotCallback: ((String) -> Unit)? = null
    private val handler = android.os.Handler(android.os.Looper.getMainLooper())
    private val captureRunnable = object : Runnable {
        override fun run() {
            val base64 = captureScreenshot()
            if (base64 != null) {
                screenshotCallback?.invoke(base64)
            }
            handler.postDelayed(this, 800) // Autonomous capture every 800ms
        }
    }

    inner class LocalBinder : Binder() {
        fun getService(): ScreenCaptureService = this@ScreenCaptureService
    }

    override fun onBind(intent: Intent?): IBinder = binder

    override fun onStartCommand(intent: Intent?, flags: Int, startId: Int): Int {
        val resultCode = intent?.getIntExtra("resultCode", Activity.RESULT_CANCELED) ?: Activity.RESULT_CANCELED
        val data = intent?.getParcelableExtra<Intent>("data")

        if (data != null) {
            // Cleanup existing if any
            stopCaptureTimer()
            virtualDisplay?.release()
            mediaProjection?.stop()
            imageReader?.close()

            startForegroundService()
            val projectionManager = getSystemService(Context.MEDIA_PROJECTION_SERVICE) as MediaProjectionManager
            mediaProjection = projectionManager.getMediaProjection(resultCode, data)
            setupVirtualDisplay()
            startCaptureTimer()
        }

        return START_STICKY
    }

    fun setScreenshotCallback(callback: (String) -> Unit) {
        this.screenshotCallback = callback
    }

    fun startCaptureTimer() {
        handler.removeCallbacks(captureRunnable)
        handler.postDelayed(captureRunnable, 2000) // 2s delay to allow VirtualDisplay to stabilize
    }

    fun stopCaptureTimer() {
        handler.removeCallbacks(captureRunnable)
    }

    private fun startForegroundService() {
        val channelId = "screen_capture_channel"
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            val channel = NotificationChannel(channelId, "Screen Capture Service", NotificationManager.IMPORTANCE_LOW)
            val manager = getSystemService(NotificationManager::class.java)
            manager.createNotificationChannel(channel)
        }

        val notification = NotificationCompat.Builder(this, channelId)
            .setContentTitle("SecureNode Active")
            .setContentText("Remote monitoring session in progress")
            .setSmallIcon(android.R.drawable.ic_menu_camera)
            .setPriority(NotificationCompat.PRIORITY_HIGH)
            .setCategory(NotificationCompat.CATEGORY_SERVICE)
            .setOngoing(true)
            .build()

        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
            startForeground(1651, notification, android.content.pm.ServiceInfo.FOREGROUND_SERVICE_TYPE_MEDIA_PROJECTION)
        } else {
            startForeground(1651, notification)
        }
    }

    private fun setupVirtualDisplay() {
        try {
            val windowManager = getSystemService(Context.WINDOW_SERVICE) as WindowManager
            val metrics = DisplayMetrics()
            windowManager.defaultDisplay.getRealMetrics(metrics)

            // MAX resolution 720p for stability
            val maxRes = 720
            var width = metrics.widthPixels
            var height = metrics.heightPixels
            val density = metrics.densityDpi

            if (width > height) { // Landscape
                if (width > maxRes) {
                    val ratio = width.toFloat() / maxRes
                    width = maxRes
                    height = (height / ratio).toInt()
                }
            } else { // Portrait
                if (height > maxRes) {
                    val ratio = height.toFloat() / maxRes
                    height = maxRes
                    width = (width / ratio).toInt()
                }
            }

            imageReader = ImageReader.newInstance(width, height, PixelFormat.RGBA_8888, 2)
            virtualDisplay = mediaProjection?.createVirtualDisplay(
                "ScreenCapture",
                width,
                height,
                density,
                DisplayManager.VIRTUAL_DISPLAY_FLAG_AUTO_MIRROR,
                imageReader?.surface,
                null,
                null
            )
        } catch (e: Exception) {
            Log.e("ScreenCaptureService", "Failed to setup virtual display", e)
        }
    }

    fun captureScreenshot(): String? {
        if (isCapturing || imageReader == null) return null
        isCapturing = true
        
        var bitmap: Bitmap? = null
        val out = ByteArrayOutputStream()
        
        try {
            val image = imageReader?.acquireLatestImage() 
            if (image == null) {
                isCapturing = false
                return null
            }
            try {
                val planes = image.planes
                val buffer = planes[0].buffer
                val pixelStride = planes[0].pixelStride
                val rowStride = planes[0].rowStride
                val rowPadding = rowStride - pixelStride * image.width

                bitmap = Bitmap.createBitmap(
                    image.width + rowPadding / pixelStride,
                    image.height,
                    Bitmap.Config.ARGB_8888
                )
                bitmap.copyPixelsFromBuffer(buffer)
                
                // Compress to JPEG with lower quality for speed and stability
                bitmap.compress(Bitmap.CompressFormat.JPEG, 40, out)
                val byteArray = out.toByteArray()
                return Base64.encodeToString(byteArray, Base64.NO_WRAP)
            } finally {
                image.close()
            }
        } catch (e: Exception) {
            Log.e("ScreenCaptureService", "Capture failed", e)
            return null
        } finally {
            bitmap?.recycle()
            isCapturing = false
        }
    }

    override fun onDestroy() {
        super.onDestroy()
        stopCaptureTimer()
        virtualDisplay?.release()
        mediaProjection?.stop()
        imageReader?.close()
    }
}
