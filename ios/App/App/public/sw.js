/**
 * Copyright 2018 Google Inc. All Rights Reserved.
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *     http://www.apache.org/licenses/LICENSE-2.0
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */

// If the loader is already loaded, just stop.
if (!self.define) {
  let registry = {};

  // Used for `eval` and `importScripts` where we can't get script URL by other means.
  // In both cases, it's safe to use a global var because those functions are synchronous.
  let nextDefineUri;

  const singleRequire = (uri, parentUri) => {
    uri = new URL(uri + ".js", parentUri).href;
    return registry[uri] || (
      
        new Promise(resolve => {
          if ("document" in self) {
            const script = document.createElement("script");
            script.src = uri;
            script.onload = resolve;
            document.head.appendChild(script);
          } else {
            nextDefineUri = uri;
            importScripts(uri);
            resolve();
          }
        })
      
      .then(() => {
        let promise = registry[uri];
        if (!promise) {
          throw new Error(`Module ${uri} didn’t register its module`);
        }
        return promise;
      })
    );
  };

  self.define = (depsNames, factory) => {
    const uri = nextDefineUri || ("document" in self ? document.currentScript.src : "") || location.href;
    if (registry[uri]) {
      // Module is already loading or loaded.
      return;
    }
    let exports = {};
    const require = depUri => singleRequire(depUri, uri);
    const specialDeps = {
      module: { uri },
      exports,
      require
    };
    registry[uri] = Promise.all(depsNames.map(
      depName => specialDeps[depName] || require(depName)
    )).then(deps => {
      factory(...deps);
      return exports;
    });
  };
}
define(['./workbox-afac4cd2'], (function (workbox) { 'use strict';

  self.skipWaiting();
  workbox.clientsClaim();
  /**
   * The precacheAndRoute() method efficiently caches and responds to
   * requests for URLs in the manifest.
   * See https://goo.gl/S9QRab
   */
  workbox.precacheAndRoute([{
    "url": "pwa-maskable-512x512.png",
    "revision": "80c4d79c84d8b04020d647ef327e1d0f"
  }, {
    "url": "pwa-512x512.png",
    "revision": "2ed8bbce130d1b6278caba7802852d85"
  }, {
    "url": "pwa-192x192.png",
    "revision": "701c9d626c770b1f4769170710cf3af7"
  }, {
    "url": "index.html",
    "revision": "1b342c54da8686ce167a7ebec8f41a5a"
  }, {
    "url": "icon.svg",
    "revision": "4b3cae47f2c7c9bc26aaf71e434f0ea7"
  }, {
    "url": "icon-maskable.svg",
    "revision": "95165ea653aa454186f3082422fc1e07"
  }, {
    "url": "apple-touch-icon.png",
    "revision": "614728459f02dcdb9378459dda0a4e93"
  }, {
    "url": "ffmpeg-core/ffmpeg-core.js",
    "revision": "19d26463a5c5da7616a183919dcbd7d0"
  }, {
    "url": "assets/worker-BzJKLsK6.js",
    "revision": null
  }, {
    "url": "assets/workbox-window.prod.es5-Bd17z0YL.js",
    "revision": null
  }, {
    "url": "assets/index-E5PsFJra.css",
    "revision": null
  }, {
    "url": "assets/index-CPL8T_Cb.js",
    "revision": null
  }, {
    "url": "apple-touch-icon.png",
    "revision": "614728459f02dcdb9378459dda0a4e93"
  }, {
    "url": "icon.svg",
    "revision": "4b3cae47f2c7c9bc26aaf71e434f0ea7"
  }, {
    "url": "pwa-192x192.png",
    "revision": "701c9d626c770b1f4769170710cf3af7"
  }, {
    "url": "pwa-512x512.png",
    "revision": "2ed8bbce130d1b6278caba7802852d85"
  }, {
    "url": "pwa-maskable-512x512.png",
    "revision": "80c4d79c84d8b04020d647ef327e1d0f"
  }, {
    "url": "manifest.webmanifest",
    "revision": "64e480fa88808c810c628ff365fd3517"
  }], {});
  workbox.cleanupOutdatedCaches();
  workbox.registerRoute(new workbox.NavigationRoute(workbox.createHandlerBoundToURL("index.html")));
  workbox.registerRoute(/\/ffmpeg-core\/.*/i, new workbox.CacheFirst({
    "cacheName": "cleantone-ffmpeg-core",
    plugins: [new workbox.ExpirationPlugin({
      maxEntries: 6,
      maxAgeSeconds: 7776000
    }), new workbox.CacheableResponsePlugin({
      statuses: [0, 200]
    })]
  }), 'GET');
  workbox.registerRoute(/^https:\/\/fonts\.(?:googleapis|gstatic)\.com\/.*/i, new workbox.CacheFirst({
    "cacheName": "google-fonts-cache",
    plugins: [new workbox.ExpirationPlugin({
      maxEntries: 20,
      maxAgeSeconds: 31536000
    }), new workbox.CacheableResponsePlugin({
      statuses: [0, 200]
    })]
  }), 'GET');

}));
