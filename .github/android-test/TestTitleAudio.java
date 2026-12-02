package com.aiustudio.blackout;

import android.app.Activity;
import android.content.Context;
import android.content.SharedPreferences;
import android.media.MediaPlayer;
import android.webkit.JavascriptInterface;
import androidx.lifecycle.DefaultLifecycleObserver;
import androidx.lifecycle.LifecycleOwner;

public final class TestTitleAudio implements DefaultLifecycleObserver {
    private final Activity activity;
    private final SharedPreferences preferences;
    private MediaPlayer player;
    private boolean foreground;
    private boolean requested = true;
    private float volume;

    TestTitleAudio(Activity activity) {
        this.activity = activity;
        preferences = activity.getSharedPreferences("aiu_test_title_audio", Context.MODE_PRIVATE);
        volume = preferences.getFloat("volume_v3", preferences.getFloat("volume_v2", preferences.getFloat("volume", 0.0933f) * 2f) * 2f);
        // Start the bundled title track during Activity initialization, before WebView input.
        foreground = true;
        syncPlayback();
    }

    @JavascriptInterface
    public void update(boolean playing, double gain) {
        if (!Double.isFinite(gain)) return;
        final float next = (float) Math.max(0, Math.min(0.748, gain));
        activity.runOnUiThread(() -> {
            if (activity.isDestroyed()) return;
            requested = playing;
            if (volume != next) {
                volume = next;
                preferences.edit().putFloat("volume_v3", next).apply();
            }
            syncPlayback();
        });
    }

    @Override
    public void onResume(LifecycleOwner owner) {
        foreground = true;
        syncPlayback();
    }

    @Override
    public void onPause(LifecycleOwner owner) {
        foreground = false;
        syncPlayback();
    }

    @Override
    public void onDestroy(LifecycleOwner owner) {
        if (player != null) player.release();
        player = null;
    }

    private void syncPlayback() {
        boolean play = foreground && requested && volume > 0;
        if (play && player == null) {
            player = MediaPlayer.create(activity, R.raw.aiu_title);
            if (player == null) return;
            player.setLooping(true);
        }
        if (player == null) return;
        player.setVolume(volume, volume);
        if (play && !player.isPlaying()) player.start();
        else if (!play && player.isPlaying()) player.pause();
    }
}
