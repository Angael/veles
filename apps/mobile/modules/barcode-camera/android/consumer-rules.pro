# ML Kit finds these classes by name. Without the constructor the scanner crashes in a release build.
-keep class * implements com.google.firebase.components.ComponentRegistrar { <init>(); }
