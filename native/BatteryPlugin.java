package com.chargefx.app;

import android.content.*;
import android.Manifest;
import android.net.Uri;
import android.os.BatteryManager;
import android.os.Build;
import android.provider.Settings;
import androidx.core.app.ActivityCompat;
import androidx.core.content.ContextCompat;
import com.getcapacitor.*;
import com.getcapacitor.annotation.CapacitorPlugin;

@CapacitorPlugin(name = "ChargeBattery")
public class BatteryPlugin extends Plugin {
    private BroadcastReceiver receiver;

    private JSObject read(Intent i) {
        JSObject o = new JSObject();
        if (i == null) return o;
        int level = i.getIntExtra(BatteryManager.EXTRA_LEVEL, -1), scale = i.getIntExtra(BatteryManager.EXTRA_SCALE, 100);
        int st = i.getIntExtra(BatteryManager.EXTRA_STATUS, -1);
        boolean ch = st == BatteryManager.BATTERY_STATUS_CHARGING || st == BatteryManager.BATTERY_STATUS_FULL;
        String[] h = {"Unknown","Unknown","Good","Overheat","Dead","Over voltage","Failure","Cold"};
        int hv = i.getIntExtra(BatteryManager.EXTRA_HEALTH, 1);
        o.put("level", Math.round(level * 100f / scale));
        o.put("charging", ch);
        o.put("status", st == BatteryManager.BATTERY_STATUS_FULL ? "Fully charged" : ch ? "Charging" : "Discharging");
        o.put("temp", i.getIntExtra(BatteryManager.EXTRA_TEMPERATURE, 0) / 10.0);
        o.put("health", hv >= 0 && hv < h.length ? h[hv] : "Unknown");
        return o;
    }

    @Override public void load() {
        receiver = new BroadcastReceiver() {
            @Override public void onReceive(Context c, Intent i) { notifyListeners("battery", read(i)); }
        };
        getContext().registerReceiver(receiver, new IntentFilter(Intent.ACTION_BATTERY_CHANGED));
    }

    @PluginMethod public void getInfo(PluginCall call) {
        call.resolve(read(getContext().registerReceiver(null, new IntentFilter(Intent.ACTION_BATTERY_CHANGED))));
    }

    @Override protected void handleOnDestroy() {
        if (receiver != null) getContext().unregisterReceiver(receiver);
    }

    @PluginMethod public void startAuto(PluginCall call) {
        if (Build.VERSION.SDK_INT >= 33 && ContextCompat.checkSelfPermission(getContext(), Manifest.permission.POST_NOTIFICATIONS) != android.content.pm.PackageManager.PERMISSION_GRANTED)
            ActivityCompat.requestPermissions(getActivity(), new String[]{Manifest.permission.POST_NOTIFICATIONS}, 1);
        ContextCompat.startForegroundService(getContext(), new Intent(getContext(), ChargeService.class));
        call.resolve();
    }

    @PluginMethod public void stopAuto(PluginCall call) {
        getContext().stopService(new Intent(getContext(), ChargeService.class));
        call.resolve();
    }

    @PluginMethod public void hasOverlay(PluginCall call) {
        JSObject o = new JSObject();
        o.put("granted", Build.VERSION.SDK_INT < 23 || Settings.canDrawOverlays(getContext()));
        call.resolve(o);
    }

    @PluginMethod public void openOverlaySettings(PluginCall call) {
        Intent i = new Intent(Settings.ACTION_MANAGE_OVERLAY_PERMISSION, Uri.parse("package:" + getContext().getPackageName()));
        i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
        getContext().startActivity(i);
        call.resolve();
    }
}
