import { test } from "node:test";
import assert from "node:assert/strict";
import { deveMostrarBaixarApp, ENDERECO_DOWNLOADS } from "../../public/js/baixar-app.js";

const UA = {
  chromeWindows:
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36",
  edgeWindows:
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36 Edg/143.0.0.0",
  firefoxWindows:
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:146.0) Gecko/20100101 Firefox/146.0",
  chromeLinux:
    "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36",
  firefoxLinux: "Mozilla/5.0 (X11; Ubuntu; Linux x86_64; rv:146.0) Gecko/20100101 Firefox/146.0",
  android:
    "Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Mobile Safari/537.36",
  androidTablet:
    "Mozilla/5.0 (Linux; Android 14; SM-X710) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36",
  iphone:
    "Mozilla/5.0 (iPhone; CPU iPhone OS 18_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.5 Mobile/15E148 Safari/604.1",
  ipad: "Mozilla/5.0 (iPad; CPU OS 18_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.5 Mobile/15E148 Safari/604.1",
  mac: "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36",
  chromeOS:
    "Mozilla/5.0 (X11; CrOS x86_64 14541.0.0) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36",
  appDesktop:
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) telao-desktop/1.1.0 Chrome/144.0.0.0 Electron/45.8.2 Safari/537.36",
};

test("aparece no computador com Windows ou Linux", () => {
  for (const nome of [
    "chromeWindows",
    "edgeWindows",
    "firefoxWindows",
    "chromeLinux",
    "firefoxLinux",
  ]) {
    assert.equal(deveMostrarBaixarApp({ userAgent: UA[nome], noApp: false }), true, nome);
  }
});

test("não aparece no celular, no tablet, no macOS nem no ChromeOS", () => {
  for (const nome of ["android", "androidTablet", "iphone", "ipad", "mac", "chromeOS"]) {
    assert.equal(deveMostrarBaixarApp({ userAgent: UA[nome], noApp: false }), false, nome);
  }
});

test("não aparece quando o navegador se declara celular", () => {
  assert.equal(
    deveMostrarBaixarApp({
      userAgent: UA.chromeLinux,
      userAgentData: { mobile: true },
      noApp: false,
    }),
    false,
  );
});

test("não aparece dentro do app desktop", () => {
  assert.equal(deveMostrarBaixarApp({ userAgent: UA.chromeWindows, noApp: true }), false);
  assert.equal(deveMostrarBaixarApp({ userAgent: UA.appDesktop, noApp: false }), false);
});

test("sem user agent, não aparece", () => {
  assert.equal(deveMostrarBaixarApp({ userAgent: undefined, noApp: false }), false);
});

test("leva à página de downloads do repositório", () => {
  assert.equal(
    ENDERECO_DOWNLOADS,
    "https://github.com/Sergio0203/share-screen-sdd/releases/latest",
  );
});
