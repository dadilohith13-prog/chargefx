#!/bin/bash
# Run after `npx cap add android`: installs native plugin and registers it.
set -e
D=android/app/src/main/java/com/chargefx/app
cp native/BatteryPlugin.java $D/BatteryPlugin.java
cat > $D/MainActivity.java <<'J'
package com.chargefx.app;
import android.os.Bundle;
import com.getcapacitor.BridgeActivity;
public class MainActivity extends BridgeActivity {
    @Override public void onCreate(Bundle b) { registerPlugin(BatteryPlugin.class); super.onCreate(b); }
}
J
