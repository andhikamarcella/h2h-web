plugins {
    id("com.android.application")
    id("org.jetbrains.kotlin.android")
}

val defaultServerUrl = (project.findProperty("HEARTFLIX_DEFAULT_URL") as String?)
    ?: "http://10.0.2.2:3099/watch"

val releaseStorePath = System.getenv("HEARTFLIX_KEYSTORE_PATH")
    ?: project.rootProject.file("heartflix-release.jks").takeIf { it.exists() }?.absolutePath

android {
    namespace = "com.h2huniverse.heartflix"
    compileSdk = 36

    defaultConfig {
        applicationId = "com.h2huniverse.heartflix"
        minSdk = 24
        targetSdk = 35
        versionCode = 1
        versionName = "1.0.0"

        buildConfigField("String", "DEFAULT_SERVER_URL", "\"$defaultServerUrl\"")
    }

    signingConfigs {
        create("release") {
            if (releaseStorePath != null) {
                storeFile = file(releaseStorePath)
                storePassword = System.getenv("HEARTFLIX_STORE_PASS") ?: "heartflix-s2u-2026"
                keyAlias = System.getenv("HEARTFLIX_KEY_ALIAS") ?: "heartflix"
                keyPassword = System.getenv("HEARTFLIX_KEY_PASS") ?: "heartflix-s2u-2026"
            }
        }
    }

    buildFeatures {
        buildConfig = true
    }

    buildTypes {
        release {
            isMinifyEnabled = false
            proguardFiles(
                getDefaultProguardFile("proguard-android-optimize.txt"),
                "proguard-rules.pro"
            )
            signingConfig = if (releaseStorePath != null) {
                signingConfigs.getByName("release")
            } else {
                signingConfigs.getByName("debug")
            }
        }
    }

    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }

    kotlinOptions {
        jvmTarget = "17"
    }
}

dependencies {
    implementation("androidx.core:core-ktx:1.15.0")
    implementation("androidx.appcompat:appcompat:1.7.0")
}
