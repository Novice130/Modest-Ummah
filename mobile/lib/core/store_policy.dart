/// Customer-facing store promises. Mirrors lib/store-policy.ts on the web,
/// which also drives the server's free-shipping rule (lib/shipping.ts).
/// Change both together.
const int kFreeShippingThreshold = 75;
const int kReturnWindowDays = 30;

const String kFreeShippingShort = 'Free over \$$kFreeShippingThreshold';
const String kShippingPromise =
    'Free US shipping over \$$kFreeShippingThreshold · $kReturnWindowDays-day returns';
