package com.lgremoteapp;

import android.content.Context;
import android.content.SharedPreferences;
import com.facebook.react.bridge.ReactApplicationContext;
import com.facebook.react.bridge.ReactContextBaseJavaModule;
import com.facebook.react.bridge.ReactMethod;
import com.facebook.react.bridge.Promise;

public class SimpleStorageModule extends ReactContextBaseJavaModule {
    private static final String PREFS_NAME = "LGRemoteAppPrefs";
    private SharedPreferences prefs;

    public SimpleStorageModule(ReactApplicationContext reactContext) {
        super(reactContext);
        prefs = reactContext.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE);
    }

    @Override
    public String getName() {
        return "SimpleStorage";
    }

    @ReactMethod
    public void setString(String key, String value, Promise promise) {
        try {
            SharedPreferences.Editor editor = prefs.edit();
            editor.putString(key, value);
            editor.apply();
            promise.resolve(true);
        } catch (Exception e) {
            promise.reject("STORAGE_ERROR", e.getMessage(), e);
        }
    }

    @ReactMethod
    public void getString(String key, Promise promise) {
        try {
            String value = prefs.getString(key, null);
            promise.resolve(value);
        } catch (Exception e) {
            promise.reject("STORAGE_ERROR", e.getMessage(), e);
        }
    }

    @ReactMethod
    public void remove(String key, Promise promise) {
        try {
            SharedPreferences.Editor editor = prefs.edit();
            editor.remove(key);
            editor.apply();
            promise.resolve(true);
        } catch (Exception e) {
            promise.reject("STORAGE_ERROR", e.getMessage(), e);
        }
    }

    @ReactMethod
    public void clear(Promise promise) {
        try {
            SharedPreferences.Editor editor = prefs.edit();
            editor.clear();
            editor.apply();
            promise.resolve(true);
        } catch (Exception e) {
            promise.reject("STORAGE_ERROR", e.getMessage(), e);
        }
    }
}



