import fs from 'node:fs';

const gradle = 'android/app/build.gradle';
let s = fs.readFileSync(gradle, 'utf8');

if (!s.includes('signingConfigs')) {
  s = s.replace(/buildTypes\s*\{/, [
    'signingConfigs {',
    '        release {',
    "            storeFile file('../../android-signing/moneta-release.jks')",
    "            storePassword 'moneta2026'",
    "            keyAlias 'moneta'",
    "            keyPassword 'moneta2026'",
    '        }',
    '    }',
    '    buildTypes {'
  ].join('\n'));
  s = s.replace(/buildTypes\s*\{[\s\S]*?release\s*\{/, (m) => m + '\n            signingConfig signingConfigs.release');
}
const run = process.env.GITHUB_RUN_NUMBER || '1';
s = s.replace(/versionCode\s+\d+/, 'versionCode ' + run);
s = s.replace(/versionName\s+"[^"]*"/, 'versionName "4.0"');
if (!s.includes('androidx.biometric')) {
  s = s.replace(/dependencies\s*\{/, 'dependencies {\n    implementation "androidx.biometric:biometric:1.1.0"');
}
fs.writeFileSync(gradle, s);

const javaDir = 'android/app/src/main/java/ht/moneta/app';
fs.mkdirSync(javaDir, { recursive: true });

const plugin = `package ht.moneta.app;

import androidx.annotation.NonNull;
import androidx.biometric.BiometricManager;
import androidx.biometric.BiometricPrompt;
import androidx.core.content.ContextCompat;
import androidx.fragment.app.FragmentActivity;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.util.concurrent.Executor;

@CapacitorPlugin(name = "MonetaBiometric")
public class MonetaBiometricPlugin extends Plugin {

    @PluginMethod
    public void isAvailable(PluginCall call) {
        JSObject ret = new JSObject();
        try {
            BiometricManager manager = BiometricManager.from(getContext());
            int result = manager.canAuthenticate(BiometricManager.Authenticators.BIOMETRIC_WEAK);
            ret.put("available", result == BiometricManager.BIOMETRIC_SUCCESS);
            ret.put("code", result);
            call.resolve(ret);
        } catch (Exception e) {
            call.reject(e.getMessage());
        }
    }

    @PluginMethod
    public void authenticate(PluginCall call) {
        final PluginCall savedCall = call;
        try {
            final FragmentActivity activity = (FragmentActivity) getActivity();
            Executor executor = ContextCompat.getMainExecutor(activity);
            BiometricPrompt prompt = new BiometricPrompt(activity, executor, new BiometricPrompt.AuthenticationCallback() {
                @Override
                public void onAuthenticationError(int errorCode, @NonNull CharSequence errString) {
                    savedCall.reject(errString != null ? errString.toString() : "error", String.valueOf(errorCode));
                }

                @Override
                public void onAuthenticationSucceeded(@NonNull BiometricPrompt.AuthenticationResult result) {
                    savedCall.resolve();
                }

                @Override
                public void onAuthenticationFailed() {
                }
            });

            BiometricPrompt.PromptInfo.Builder builder = new BiometricPrompt.PromptInfo.Builder()
                .setTitle(call.getString("title", "MONETA"))
                .setSubtitle(call.getString("subtitle", ""))
                .setDescription(call.getString("description", ""))
                .setNegativeButtonText(call.getString("cancel", "Annuler"))
                .setAllowedAuthenticators(BiometricManager.Authenticators.BIOMETRIC_WEAK)
                .setConfirmationRequired(false);
            prompt.authenticate(builder.build());
        } catch (Exception e) {
            savedCall.reject(e.getMessage());
        }
    }
}
`;
fs.writeFileSync(javaDir + '/MonetaBiometricPlugin.java', plugin);

const main = `package ht.moneta.app;

import android.os.Bundle;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    @Override
    public void onCreate(Bundle savedInstanceState) {
        registerPlugin(MonetaBiometricPlugin.class);
        super.onCreate(savedInstanceState);
    }
}
`;
fs.writeFileSync(javaDir + '/MainActivity.java', main);

console.log('projet Android adapte : plugin empreinte + signature');
