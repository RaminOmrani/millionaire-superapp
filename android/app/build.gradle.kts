plugins {
    id("com.android.application")
}

// CI passes -PversionCode=<run number> -PversionName=1.0.<run number>.
val appVersionCode = providers.gradleProperty("versionCode").orElse("1").get().toInt()
val appVersionName = providers.gradleProperty("versionName").orElse("1.0.0").get()

// Release signing comes only from the environment (CI secrets). Without it the
// release build stays unsigned; the keystore never lives in this repository.
val keystoreFile = providers.environmentVariable("ANDROID_KEYSTORE_FILE").orNull
val keystorePassword = providers.environmentVariable("ANDROID_KEYSTORE_PASSWORD").orNull
val keyAliasName = providers.environmentVariable("ANDROID_KEY_ALIAS").orElse("millionaire").get()
val canSignRelease = !keystoreFile.isNullOrBlank() && !keystorePassword.isNullOrBlank()

android {
    namespace = "com.softmiliac.app"
    compileSdk = 36

    defaultConfig {
        applicationId = "com.softmiliac.app"
        minSdk = 24
        targetSdk = 36
        versionCode = appVersionCode
        versionName = appVersionName
    }

    signingConfigs {
        if (canSignRelease) {
            create("release") {
                storeFile = file(keystoreFile!!)
                storeType = "pkcs12"
                storePassword = keystorePassword
                keyAlias = keyAliasName
                keyPassword = keystorePassword
            }
        }
    }

    buildTypes {
        getByName("release") {
            // A TWA is a thin launcher around the browser: almost no code to shrink.
            isMinifyEnabled = false
            isShrinkResources = false
            if (canSignRelease) {
                signingConfig = signingConfigs.getByName("release")
            }
        }
    }
}

dependencies {
    implementation("com.google.androidbrowserhelper:androidbrowserhelper:2.8.0")
}
