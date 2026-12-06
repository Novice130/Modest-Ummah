# Required by flutter_stripe (see its README, Android requirements).
# Push provisioning (adding cards to Google Wallet) is not used. Its inner class
# names are obfuscated and change between Stripe releases ($g, then $f), so match
# the whole package rather than naming them.
-dontwarn com.stripe.android.pushProvisioning.**
-dontwarn kotlinx.parcelize.Parceler$DefaultImpls
-dontwarn kotlinx.parcelize.Parceler
-dontwarn kotlinx.parcelize.Parcelize
-keep class com.stripe.** { *; }
