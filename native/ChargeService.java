package com.chargefx.app;

import android.app.*;
import android.content.*;
import android.os.*;
import android.provider.Settings;
import androidx.core.app.NotificationCompat;

public class ChargeService extends Service {
    private BroadcastReceiver receiver;

    @Override public IBinder onBind(Intent i) { return null; }

    @Override public int onStartCommand(Intent i, int f, int id) {
        NotificationManager nm = (NotificationManager) getSystemService(NOTIFICATION_SERVICE);
        if (Build.VERSION.SDK_INT >= 26) {
            nm.createNotificationChannel(new NotificationChannel("cfx_svc", "CHARGE FX running", NotificationManager.IMPORTANCE_MIN));
            nm.createNotificationChannel(new NotificationChannel("cfx_launch", "Charging animation", NotificationManager.IMPORTANCE_HIGH));
        }
        Notification n = new NotificationCompat.Builder(this, "cfx_svc")
            .setSmallIcon(android.R.drawable.ic_lock_idle_charging)
            .setContentTitle("CHARGE FX is waiting for charger").setOngoing(true).build();
        if (Build.VERSION.SDK_INT >= 34) startForeground(1, n, android.content.pm.ServiceInfo.FOREGROUND_SERVICE_TYPE_SPECIAL_USE);
        else startForeground(1, n);
        if (receiver == null) {
            receiver = new BroadcastReceiver() {
                @Override public void onReceive(Context c, Intent in) { launch(); }
            };
            registerReceiver(receiver, new IntentFilter(Intent.ACTION_POWER_CONNECTED));
        }
        return START_STICKY;
    }

    private void launch() {
        Intent a = new Intent(this, MainActivity.class).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_REORDER_TO_FRONT | Intent.FLAG_ACTIVITY_SINGLE_TOP);
        if (Build.VERSION.SDK_INT < 23 || Settings.canDrawOverlays(this)) {
            try { startActivity(a); } catch (Exception e) { }
        }
        PendingIntent pi = PendingIntent.getActivity(this, 0, a, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
        Notification n = new NotificationCompat.Builder(this, "cfx_launch")
            .setSmallIcon(android.R.drawable.ic_lock_idle_charging)
            .setContentTitle("Charging").setContentText("Tap to open CHARGE FX")
            .setPriority(NotificationCompat.PRIORITY_HIGH).setCategory(NotificationCompat.CATEGORY_ALARM)
            .setFullScreenIntent(pi, true).setContentIntent(pi).setAutoCancel(true).build();
        ((NotificationManager) getSystemService(NOTIFICATION_SERVICE)).notify(2, n);
    }

    @Override public void onDestroy() {
        if (receiver != null) unregisterReceiver(receiver);
        super.onDestroy();
    }
}
