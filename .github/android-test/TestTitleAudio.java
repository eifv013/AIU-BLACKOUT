package com.aiustudio.blackout;

import android.app.Activity;
import android.content.Context;
import android.content.SharedPreferences;
import android.media.MediaPlayer;
import android.os.Handler;
import android.os.Looper;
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
    // 페이드 상태: 현재 실제 출력 음량(0~volume)과 단계 처리기
    private float level;
    private final Handler fader = new Handler(Looper.getMainLooper());
    private static final int FADE_STEP_MS = 40;
    private static final float FADE_MS = 600f;
    private final Runnable fadeTick = this::fadeStep;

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
        fader.removeCallbacks(fadeTick);
        if (player != null) player.release();
        player = null;
    }

    private void syncPlayback() {
        boolean play = foreground && requested && volume > 0;
        if (play && player == null) {
            player = MediaPlayer.create(activity, R.raw.aiu_title);
            if (player == null) return;
            player.setLooping(true);
            level = 0f;
        }
        if (player == null) return;
        if (!foreground) {
            // 앱이 백그라운드로 가면 즉시 정지(페이드 없이)
            fader.removeCallbacks(fadeTick);
            level = 0f;
            player.setVolume(0f, 0f);
            if (player.isPlaying()) player.pause();
            return;
        }
        if (play && !player.isPlaying()) {
            player.setVolume(level, level);
            player.start();
        }
        // 목표 음량까지 서서히 이동(전투 진입 시 뚝 끊기지 않게)
        fader.removeCallbacks(fadeTick);
        fader.post(fadeTick);
    }

    private void fadeStep() {
        if (player == null || activity.isDestroyed()) return;
        boolean play = foreground && requested && volume > 0;
        float target = play ? volume : 0f;
        float step = Math.max(0.001f, volume) * FADE_STEP_MS / FADE_MS;
        if (level < target) level = Math.min(target, level + step);
        else if (level > target) level = Math.max(target, level - step);
        try {
            player.setVolume(level, level);
            if (!play && level <= 0f) {
                if (player.isPlaying()) player.pause();
                return;
            }
        } catch (IllegalStateException e) {
            return;
        }
        if (level != target) fader.postDelayed(fadeTick, FADE_STEP_MS);
    }
}
