#!/bin/bash
# Run after `npx cap add android`: installs native code and patches the manifest.
set -e
D=android/app/src/main/java/com/chargefx/app
cp native/BatteryPlugin.java native/ChargeService.java $D/
cat > $D/MainActivity.java <<'J'
package com.chargefx.app;
import android.os.Bundle;
import com.getcapacitor.BridgeActivity;
public class MainActivity extends BridgeActivity {
    @Override public void onCreate(Bundle b) { registerPlugin(BatteryPlugin.class); super.onCreate(b); }
}
J
python3 - <<'P'
p='android/app/src/main/AndroidManifest.xml'
s=open(p).read()
perms=''.join('    <uses-permission android:name="android.permission.%s"/>\n'%x for x in ['FOREGROUND_SERVICE','FOREGROUND_SERVICE_SPECIAL_USE','POST_NOTIFICATIONS','USE_FULL_SCREEN_INTENT','SYSTEM_ALERT_WINDOW','WAKE_LOCK'])
s=s.replace('</manifest>',perms+'</manifest>')
s=s.replace('<activity','<activity android:showWhenLocked="true" android:turnScreenOn="true"',1)
svc='''    <service android:name=".ChargeService" android:exported="false" android:foregroundServiceType="specialUse">
        <property android:name="android.app.PROPERTY_SPECIAL_USE_FGS_SUBTYPE" android:value="charging animation launcher"/>
    </service>
'''
s=s.replace('</application>',svc+'</application>')
open(p,'w').write(s)
P
