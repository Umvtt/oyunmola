# OyunMola logo and icons

Pictures by Umut (Nano Banana), cut out and made small here.

- `logo.webp`: name for the header, 393 x 96, shown 46 px high (188 px wide) so that it stays sharp on every screen. It belongs on the dark bar (#22120a), not on an orange box.
- `favicon.ico`: tab icon with 16, 24, 32 and 48 px. At 16 and 24 the bell has no loop, so that the face is bigger.
- `icon-16.png`, `icon-32.png`, `icon-192.png`, `icon-512.png`, `apple-touch-icon.png` (180 px, dark background).

```html
<link rel="icon" href="marka/favicon.ico" sizes="any">
<link rel="icon" type="image/png" sizes="32x32" href="marka/icon-32.png">
<link rel="icon" type="image/png" sizes="192x192" href="marka/icon-192.png">
<link rel="apple-touch-icon" href="marka/apple-touch-icon.png">
<img src="marka/logo.webp" width="188" height="46" alt="OyunMola">
```
