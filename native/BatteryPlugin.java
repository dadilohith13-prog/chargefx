package com.chargefx.app;

import android.content.*;
import android.os.BatteryManager;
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
}
