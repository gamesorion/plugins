---
title: Environment and screen
group: Platform
description: Language, device type and fullscreen.
keywords: language locale device mobile fullscreen payload i18n
---

These are available after `init()`. Before that, they throw `NOT_CONNECTED`.

## sdk.environment

| Field | Meaning |
| --- | --- |
| `app.id` | Your application ID, as text |
| `i18n.lang` | Language of the Orion page, for example `en` |
| `platform` | Always `'orion'`. Useful when one build runs on several sites |
| `mode` | `'public'` or `'preview'` |
| `payload` | Text from `?payload=` in the game's address, up to 512 characters. Anyone can write such a link, so don't trust it |

```js
const lang = ['en', 'de', 'tr'].includes(sdk.environment.i18n.lang)
  ? sdk.environment.i18n.lang
  : 'en';
```

## sdk.deviceInfo

`type` is `desktop`, `mobile`, `tablet` or `tv`. The methods `isDesktop()`, `isMobile()`, `isTablet()` and `isTV()` answer the same question.

This is a guess based on touch and screen size. Use it for a first choice, such as showing touch controls. A laptop can have a touch screen, so also react to what the player does.

## sdk.screen.fullscreen

| Member | Meaning |
| --- | --- |
| `status` | `'on'` or `'off'` |
| `request()` | Opens fullscreen |
| `exit()` | Leaves fullscreen |

```js
fullscreenButton.addEventListener('click', () => {
  sdk.screen.fullscreen.request().catch(() => {
    fullscreenButton.hidden = true;
  });
});
```

Browsers allow it only after a click or tap. Some phones don't offer it at all, and then it fails with `UNSUPPORTED`. `STATUS_ON` and `STATUS_OFF` hold the two values of `status`.
