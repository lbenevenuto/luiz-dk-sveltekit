## [1.10.31](https://github.com/lbenevenuto/luiz-dk-sveltekit/compare/v1.10.30...v1.10.31) (2027-01-01)

### 🔧 Chores

* **deps:** update the lint tooling ([#169](https://github.com/lbenevenuto/luiz-dk-sveltekit/issues/169)) ([016a001](https://github.com/lbenevenuto/luiz-dk-sveltekit/commit/016a0018d929061b14276451d3d31033a616c23c))

**Full Changelog**: https://github.com/lbenevenuto/luiz-dk-sveltekit/compare/v1.10.30...v1.10.31

## [1.10.30](https://github.com/lbenevenuto/luiz-dk-sveltekit/compare/v1.10.29...v1.10.30) (2027-01-01)

### 🔧 Chores

* **deps:** fix minimatch and glob advisories ([#166](https://github.com/lbenevenuto/luiz-dk-sveltekit/issues/166)) ([a7c8258](https://github.com/lbenevenuto/luiz-dk-sveltekit/commit/a7c8258873688412cd8c69e6aeaea19d8a4aa88b))
* **deps:** update node dependencies ([#165](https://github.com/lbenevenuto/luiz-dk-sveltekit/issues/165)) ([780c99a](https://github.com/lbenevenuto/luiz-dk-sveltekit/commit/780c99a1b1a049e4d58be4918b7536c106412f1d))
* **deps:** update Sentry to 11.30.0 ([#168](https://github.com/lbenevenuto/luiz-dk-sveltekit/issues/168)) ([4333962](https://github.com/lbenevenuto/luiz-dk-sveltekit/commit/433396273dd5ce6d04764a8bc734918c1b705fbf))
* **deps:** update SvelteKit to 3.7.1 and Svelte to 5.64.0 ([#167](https://github.com/lbenevenuto/luiz-dk-sveltekit/issues/167)) ([441c87f](https://github.com/lbenevenuto/luiz-dk-sveltekit/commit/441c87fde4ee7cd833b9298567da1f861a20ce33))

**Full Changelog**: https://github.com/lbenevenuto/luiz-dk-sveltekit/compare/v1.10.29...v1.10.30

## [1.10.29](https://github.com/lbenevenuto/luiz-dk-sveltekit/compare/v1.10.28...v1.10.29) (2026-12-27)

### 🔧 Chores

* clean up the small leftovers of the review ([#164](https://github.com/lbenevenuto/luiz-dk-sveltekit/issues/164)) ([e18bda7](https://github.com/lbenevenuto/luiz-dk-sveltekit/commit/e18bda7961cc32717ae660a15605dc97d69adac7))

**Full Changelog**: https://github.com/lbenevenuto/luiz-dk-sveltekit/compare/v1.10.28...v1.10.29

## [1.10.28](https://github.com/lbenevenuto/luiz-dk-sveltekit/compare/v1.10.27...v1.10.28) (2026-12-27)

### ♻️ Refactoring

* **auth:** share the loading block and the provider buttons ([#161](https://github.com/lbenevenuto/luiz-dk-sveltekit/issues/161)) ([863fb2c](https://github.com/lbenevenuto/luiz-dk-sveltekit/commit/863fb2c627d43bb6c50ad022738ada0ca688de1c))
* **auth:** shorten the Clerk helper ([#162](https://github.com/lbenevenuto/luiz-dk-sveltekit/issues/162)) ([aa480ca](https://github.com/lbenevenuto/luiz-dk-sveltekit/commit/aa480ca1194841b266900ee554c070c68eea6501))
* **auth:** use Clerk's official types ([#163](https://github.com/lbenevenuto/luiz-dk-sveltekit/issues/163)) ([1ff6145](https://github.com/lbenevenuto/luiz-dk-sveltekit/commit/1ff614598753ed5ea1765e1bbe858908cb0b01c3))

**Full Changelog**: https://github.com/lbenevenuto/luiz-dk-sveltekit/compare/v1.10.27...v1.10.28

## [1.10.27](https://github.com/lbenevenuto/luiz-dk-sveltekit/compare/v1.10.26...v1.10.27) (2026-12-27)

### ♻️ Refactoring

* **server:** remove code that can never run ([#160](https://github.com/lbenevenuto/luiz-dk-sveltekit/issues/160)) ([9401d0f](https://github.com/lbenevenuto/luiz-dk-sveltekit/commit/9401d0feb910716506d37e404c3becd4b71b1ead))

### 👷 CI/CD

* **deploy:** run one deploy at a time ([#159](https://github.com/lbenevenuto/luiz-dk-sveltekit/issues/159)) ([dc01665](https://github.com/lbenevenuto/luiz-dk-sveltekit/commit/dc0166597227c7e0ef173e60e55a2430e8f30bed))

**Full Changelog**: https://github.com/lbenevenuto/luiz-dk-sveltekit/compare/v1.10.26...v1.10.27

## [1.10.26](https://github.com/lbenevenuto/luiz-dk-sveltekit/compare/v1.10.25...v1.10.26) (2026-12-26)

### ♻️ Refactoring

* **auth:** remove the Clerk webhook ([#158](https://github.com/lbenevenuto/luiz-dk-sveltekit/issues/158)) ([049c689](https://github.com/lbenevenuto/luiz-dk-sveltekit/commit/049c6899c88c1e3ba88f265019d458ff3225f288))

**Full Changelog**: https://github.com/lbenevenuto/luiz-dk-sveltekit/compare/v1.10.25...v1.10.26

## [1.10.25](https://github.com/lbenevenuto/luiz-dk-sveltekit/compare/v1.10.24...v1.10.25) (2026-12-26)

### 🐛 Bug Fixes

* **auth:** let visitors correct a wrong reset code ([#156](https://github.com/lbenevenuto/luiz-dk-sveltekit/issues/156)) ([545a15f](https://github.com/lbenevenuto/luiz-dk-sveltekit/commit/545a15fd1d85a2bacf5ffb985e8d24d7a0ec3097))
* **auth:** make public pages fast when signed in and keep the admin filter ([#157](https://github.com/lbenevenuto/luiz-dk-sveltekit/issues/157)) ([0d7d4a6](https://github.com/lbenevenuto/luiz-dk-sveltekit/commit/0d7d4a6ab07495e2e5d37095063a167f34369db7))
* **auth:** show Clerk's bot check and unlock the social buttons after Back ([#155](https://github.com/lbenevenuto/luiz-dk-sveltekit/issues/155)) ([2e63d73](https://github.com/lbenevenuto/luiz-dk-sveltekit/commit/2e63d73dd8da423798c4bebf3629bcdf719b6c8b))
* **auth:** show Clerk's full error texts ([#154](https://github.com/lbenevenuto/luiz-dk-sveltekit/issues/154)) ([739b1fd](https://github.com/lbenevenuto/luiz-dk-sveltekit/commit/739b1fdb533abbcaf70375d9285f8ccb71be5a92))
* **dashboard:** say when there are no statistics ([#151](https://github.com/lbenevenuto/luiz-dk-sveltekit/issues/151)) ([00d78d4](https://github.com/lbenevenuto/luiz-dk-sveltekit/commit/00d78d48f53cada4be58a5afacce985a60c4c77f))
* **profile:** make the device icon and the filled danger buttons readable ([#153](https://github.com/lbenevenuto/luiz-dk-sveltekit/issues/153)) ([3df66bc](https://github.com/lbenevenuto/luiz-dk-sveltekit/commit/3df66bc8c4255ebef29e57c7888c858b2cb05230))
* **sentry:** send the release with server errors ([#150](https://github.com/lbenevenuto/luiz-dk-sveltekit/issues/150)) ([be9607b](https://github.com/lbenevenuto/luiz-dk-sveltekit/commit/be9607b994b1beb38a0a37725ed85542975f98a0))
* **seo:** give the dashboard, the admin pages and the sign-in callback a title ([#152](https://github.com/lbenevenuto/luiz-dk-sveltekit/issues/152)) ([0f00c72](https://github.com/lbenevenuto/luiz-dk-sveltekit/commit/0f00c72e44971acccab91056f7ae5dae5375fc12))

**Full Changelog**: https://github.com/lbenevenuto/luiz-dk-sveltekit/compare/v1.10.24...v1.10.25

## [1.10.24](https://github.com/lbenevenuto/luiz-dk-sveltekit/compare/v1.10.23...v1.10.24) (2026-12-23)

### 🐛 Bug Fixes

* **profile:** make Clerk's buttons visible ([#149](https://github.com/lbenevenuto/luiz-dk-sveltekit/issues/149)) ([6e5cbc7](https://github.com/lbenevenuto/luiz-dk-sveltekit/commit/6e5cbc750201a0ac5a2ef8409c2c575182c68aee))

**Full Changelog**: https://github.com/lbenevenuto/luiz-dk-sveltekit/compare/v1.10.23...v1.10.24

## [1.10.23](https://github.com/lbenevenuto/luiz-dk-sveltekit/compare/v1.10.22...v1.10.23) (2026-12-23)

### 🐛 Bug Fixes

* **auth:** use the official GitHub and Google logos on the sign-in buttons ([#148](https://github.com/lbenevenuto/luiz-dk-sveltekit/issues/148)) ([b0a7b4f](https://github.com/lbenevenuto/luiz-dk-sveltekit/commit/b0a7b4f8dde83955e892e406d3c91985ae909fe5))

**Full Changelog**: https://github.com/lbenevenuto/luiz-dk-sveltekit/compare/v1.10.22...v1.10.23

## [1.10.22](https://github.com/lbenevenuto/luiz-dk-sveltekit/compare/v1.10.21...v1.10.22) (2026-12-23)

### 📦 Build

* **cloudflare:** move from Pages to Workers with adapter 10 ([#146](https://github.com/lbenevenuto/luiz-dk-sveltekit/issues/146)) ([c62da00](https://github.com/lbenevenuto/luiz-dk-sveltekit/commit/c62da009ca5d101496a46228a69d1b0d1ac539ef))

**Full Changelog**: https://github.com/lbenevenuto/luiz-dk-sveltekit/compare/v1.10.21...v1.10.22

## [1.10.21](https://github.com/lbenevenuto/luiz-dk-sveltekit/compare/v1.10.20...v1.10.21) (2026-12-23)

### 🐛 Bug Fixes

* **webhooks:** accept valid Clerk webhooks again ([#147](https://github.com/lbenevenuto/luiz-dk-sveltekit/issues/147)) ([b119faf](https://github.com/lbenevenuto/luiz-dk-sveltekit/commit/b119faf11b5a3bcf1193fd01833492bd699ee577))

**Full Changelog**: https://github.com/lbenevenuto/luiz-dk-sveltekit/compare/v1.10.20...v1.10.21

## [1.10.20](https://github.com/lbenevenuto/luiz-dk-sveltekit/compare/v1.10.19...v1.10.20) (2026-12-23)

### 👷 CI/CD

* **deps:** keep AI attribution out of the weekly update ([#145](https://github.com/lbenevenuto/luiz-dk-sveltekit/issues/145)) ([7e7daeb](https://github.com/lbenevenuto/luiz-dk-sveltekit/commit/7e7daebc7dbb7a9c9c415b43a70a1ac4259fc38d))

**Full Changelog**: https://github.com/lbenevenuto/luiz-dk-sveltekit/compare/v1.10.19...v1.10.20

## [1.10.19](https://github.com/lbenevenuto/luiz-dk-sveltekit/compare/v1.10.18...v1.10.19) (2026-12-23)

### 🔧 Chores

* **deps:** move Clerk's browser script from version 5 to 6 ([#143](https://github.com/lbenevenuto/luiz-dk-sveltekit/issues/143)) ([457ca43](https://github.com/lbenevenuto/luiz-dk-sveltekit/commit/457ca433ea997784e9c70d19c2cb169cc251c66b))

**Full Changelog**: https://github.com/lbenevenuto/luiz-dk-sveltekit/compare/v1.10.18...v1.10.19

## [1.10.18](https://github.com/lbenevenuto/luiz-dk-sveltekit/compare/v1.10.17...v1.10.18) (2026-12-23)

### 🔧 Chores

* **deps:** fix postcss-selector-parser advisory ([#144](https://github.com/lbenevenuto/luiz-dk-sveltekit/issues/144)) ([e850181](https://github.com/lbenevenuto/luiz-dk-sveltekit/commit/e850181a614574247013bd8737ae41c7175792a6))

**Full Changelog**: https://github.com/lbenevenuto/luiz-dk-sveltekit/compare/v1.10.17...v1.10.18

## [1.10.17](https://github.com/lbenevenuto/luiz-dk-sveltekit/compare/v1.10.16...v1.10.17) (2026-12-23)

### ♻️ Refactoring

* **api:** remove the counter reset endpoint ([#142](https://github.com/lbenevenuto/luiz-dk-sveltekit/issues/142)) ([f7d09b0](https://github.com/lbenevenuto/luiz-dk-sveltekit/commit/f7d09b0b46e110cc16f3279063cbadccf38d97e8))

### 👷 CI/CD

* **deps:** keep RELEASE_TOKEN out of the job that runs Claude ([#141](https://github.com/lbenevenuto/luiz-dk-sveltekit/issues/141)) ([08856ed](https://github.com/lbenevenuto/luiz-dk-sveltekit/commit/08856ed1553e68943244fd23405d6a13ecb537ad))

**Full Changelog**: https://github.com/lbenevenuto/luiz-dk-sveltekit/compare/v1.10.16...v1.10.17

## [1.10.16](https://github.com/lbenevenuto/luiz-dk-sveltekit/compare/v1.10.15...v1.10.16) (2026-12-23)

### 🐛 Bug Fixes

* **shortener:** use a 60 second rate limit window by default ([#140](https://github.com/lbenevenuto/luiz-dk-sveltekit/issues/140)) ([ef58c80](https://github.com/lbenevenuto/luiz-dk-sveltekit/commit/ef58c80925f0dddf5c26e9abf8dbdaa0fe73afe1))

### ♻️ Refactoring

* **admin:** remove the unused removeRole action ([#139](https://github.com/lbenevenuto/luiz-dk-sveltekit/issues/139)) ([1c39942](https://github.com/lbenevenuto/luiz-dk-sveltekit/commit/1c399424abb015e04075423c8a13cc9921023fca))

### 🔧 Chores

* **deps:** update SvelteKit to 3.7.0 and use enhance as an attachment ([#138](https://github.com/lbenevenuto/luiz-dk-sveltekit/issues/138)) ([3b3248c](https://github.com/lbenevenuto/luiz-dk-sveltekit/commit/3b3248cce40cbbe41550044c6f2495d44e78848a))

**Full Changelog**: https://github.com/lbenevenuto/luiz-dk-sveltekit/compare/v1.10.15...v1.10.16

## [1.10.15](https://github.com/lbenevenuto/luiz-dk-sveltekit/compare/v1.10.14...v1.10.15) (2026-12-23)

### 🐛 Bug Fixes

* **seo:** name luiz.dk as the original address on every host ([#134](https://github.com/lbenevenuto/luiz-dk-sveltekit/issues/134)) ([a34ac8c](https://github.com/lbenevenuto/luiz-dk-sveltekit/commit/a34ac8c18217d930888517b01a0da1e80808fdcb))
* **setup:** keep bun.lock on clear and create the local database folder ([#136](https://github.com/lbenevenuto/luiz-dk-sveltekit/issues/136)) ([6f4773d](https://github.com/lbenevenuto/luiz-dk-sveltekit/commit/6f4773dffb0454299028bbcf1d02d696b528113e))

### 📝 Documentation

* correct the Clerk guide and the release table ([#137](https://github.com/lbenevenuto/luiz-dk-sveltekit/issues/137)) ([9aa2579](https://github.com/lbenevenuto/luiz-dk-sveltekit/commit/9aa25795eca0b9cb9c04647a2b8d2f82c3d1694c))

### ♻️ Refactoring

* **ui:** replace deprecated Svelte template syntax ([#135](https://github.com/lbenevenuto/luiz-dk-sveltekit/issues/135)) ([ebb6fbe](https://github.com/lbenevenuto/luiz-dk-sveltekit/commit/ebb6fbe32496dee21f7ec1d893bb0f20edba7e86))

**Full Changelog**: https://github.com/lbenevenuto/luiz-dk-sveltekit/compare/v1.10.14...v1.10.15

## [1.10.14](https://github.com/lbenevenuto/luiz-dk-sveltekit/compare/v1.10.13...v1.10.14) (2026-12-22)

### 🐛 Bug Fixes

* **admin:** list all users, 100 per page ([#131](https://github.com/lbenevenuto/luiz-dk-sveltekit/issues/131)) ([bb9be01](https://github.com/lbenevenuto/luiz-dk-sveltekit/commit/bb9be0196f24542b54313f55eae5fe118d024fdf))

**Full Changelog**: https://github.com/lbenevenuto/luiz-dk-sveltekit/compare/v1.10.13...v1.10.14

## [1.10.13](https://github.com/lbenevenuto/luiz-dk-sveltekit/compare/v1.10.12...v1.10.13) (2026-12-22)

### 🐛 Bug Fixes

* **admin:** keep at least one admin ([#130](https://github.com/lbenevenuto/luiz-dk-sveltekit/issues/130)) ([10a1c8f](https://github.com/lbenevenuto/luiz-dk-sveltekit/commit/10a1c8fdc7ecbc29b277656f0593aa49acc9534f))
* **analytics:** remove the 180 day range ([#132](https://github.com/lbenevenuto/luiz-dk-sveltekit/issues/132)) ([5f33c56](https://github.com/lbenevenuto/luiz-dk-sveltekit/commit/5f33c5626c7a2744f043bc65c4b396565abc6fb2))

### 🔧 Chores

* remove unused packages and chart parts ([#133](https://github.com/lbenevenuto/luiz-dk-sveltekit/issues/133)) ([c569ae1](https://github.com/lbenevenuto/luiz-dk-sveltekit/commit/c569ae1d15e20228a158c5c60058e42cbbc56d20))

**Full Changelog**: https://github.com/lbenevenuto/luiz-dk-sveltekit/compare/v1.10.12...v1.10.13

## [1.10.12](https://github.com/lbenevenuto/luiz-dk-sveltekit/compare/v1.10.11...v1.10.12) (2026-12-22)

### 👷 CI/CD

* cancel superseded builds on main ([#129](https://github.com/lbenevenuto/luiz-dk-sveltekit/issues/129)) ([b78fae6](https://github.com/lbenevenuto/luiz-dk-sveltekit/commit/b78fae6ce50916794aa95dac5cc3188d648af1e7))

**Full Changelog**: https://github.com/lbenevenuto/luiz-dk-sveltekit/compare/v1.10.11...v1.10.12

## [1.10.11](https://github.com/lbenevenuto/luiz-dk-sveltekit/compare/v1.10.10...v1.10.11) (2026-12-22)

### 🐛 Bug Fixes

* **security:** count anonymous requests atomically ([#128](https://github.com/lbenevenuto/luiz-dk-sveltekit/issues/128)) ([7fe5696](https://github.com/lbenevenuto/luiz-dk-sveltekit/commit/7fe5696195810ee624e704de406b5d27da5199cc))

**Full Changelog**: https://github.com/lbenevenuto/luiz-dk-sveltekit/compare/v1.10.10...v1.10.11

## [1.10.10](https://github.com/lbenevenuto/luiz-dk-sveltekit/compare/v1.10.9...v1.10.10) (2026-12-22)

### 🐛 Bug Fixes

* **auth:** confirm resent reset codes and handle an extra check ([#125](https://github.com/lbenevenuto/luiz-dk-sveltekit/issues/125)) ([a8e4c88](https://github.com/lbenevenuto/luiz-dk-sveltekit/commit/a8e4c88b2a13debcc732c2d8bb9380bba208530d))
* **auth:** return to the dashboard after signing in ([#123](https://github.com/lbenevenuto/luiz-dk-sveltekit/issues/123)) ([8d91d12](https://github.com/lbenevenuto/luiz-dk-sveltekit/commit/8d91d1200555b22f21f2f75a69809f03612273fe))
* **auth:** show why a Google or GitHub sign-in failed ([#124](https://github.com/lbenevenuto/luiz-dk-sveltekit/issues/124)) ([891c9bb](https://github.com/lbenevenuto/luiz-dk-sveltekit/commit/891c9bb70a93183cc8420602bc4ede689b9cdc47))
* **auth:** stop the header flashing Sign In to signed-in visitors ([#120](https://github.com/lbenevenuto/luiz-dk-sveltekit/issues/120)) ([46fcb45](https://github.com/lbenevenuto/luiz-dk-sveltekit/commit/46fcb451cc0a934e6d7adb47a8cc1cd5c2dcdb3e))
* **profile:** make the Primary badge readable ([#121](https://github.com/lbenevenuto/luiz-dk-sveltekit/issues/121)) ([a4043ea](https://github.com/lbenevenuto/luiz-dk-sveltekit/commit/a4043eac0e87fcab2a077c6fd8abd5c0498dc6c1))
* **profile:** wait for Clerk before redirecting to login ([#119](https://github.com/lbenevenuto/luiz-dk-sveltekit/issues/119)) ([20b4e02](https://github.com/lbenevenuto/luiz-dk-sveltekit/commit/20b4e025b4a5a97a06ef215c92ee71e6740092f4))
* **security:** allow the Clerk session worker in the CSP ([#122](https://github.com/lbenevenuto/luiz-dk-sveltekit/issues/122)) ([3f77bc6](https://github.com/lbenevenuto/luiz-dk-sveltekit/commit/3f77bc631f0ab4da3f0c77031c9585bd43eb4ff8))

### ♻️ Refactoring

* **auth:** use the Clerk types on the sign-in pages ([#126](https://github.com/lbenevenuto/luiz-dk-sveltekit/issues/126)) ([b9b8a1c](https://github.com/lbenevenuto/luiz-dk-sveltekit/commit/b9b8a1c458336011eb20da878d9ecefc0d4e9d6f))

### 🔧 Chores

* **deploy:** keep production data out of previews ([#127](https://github.com/lbenevenuto/luiz-dk-sveltekit/issues/127)) ([adf7a1a](https://github.com/lbenevenuto/luiz-dk-sveltekit/commit/adf7a1a12fd4a3db252417ac183cbdcbe8988ce8))

**Full Changelog**: https://github.com/lbenevenuto/luiz-dk-sveltekit/compare/v1.10.9...v1.10.10

## [1.10.9](https://github.com/lbenevenuto/luiz-dk-sveltekit/compare/v1.10.8...v1.10.9) (2026-12-22)

### 🐛 Bug Fixes

* **admin:** keep the activity log on the selected user ([#118](https://github.com/lbenevenuto/luiz-dk-sveltekit/issues/118)) ([efc694a](https://github.com/lbenevenuto/luiz-dk-sveltekit/commit/efc694a4223b147a49a88712fea8ae81b82ea1e3))

**Full Changelog**: https://github.com/lbenevenuto/luiz-dk-sveltekit/compare/v1.10.8...v1.10.9

## [1.10.8](https://github.com/lbenevenuto/luiz-dk-sveltekit/compare/v1.10.7...v1.10.8) (2026-12-22)

### 🐛 Bug Fixes

* **admin:** search URLs by text of any length ([#117](https://github.com/lbenevenuto/luiz-dk-sveltekit/issues/117)) ([6406014](https://github.com/lbenevenuto/luiz-dk-sveltekit/commit/640601429cb958c0dbb6e51e00150dec13ab7098))

**Full Changelog**: https://github.com/lbenevenuto/luiz-dk-sveltekit/compare/v1.10.7...v1.10.8

## [1.10.7](https://github.com/lbenevenuto/luiz-dk-sveltekit/compare/v1.10.6...v1.10.7) (2026-12-22)

### 🐛 Bug Fixes

* **profile:** center the account card ([#116](https://github.com/lbenevenuto/luiz-dk-sveltekit/issues/116)) ([d55e6fa](https://github.com/lbenevenuto/luiz-dk-sveltekit/commit/d55e6fa2316ae7579776ace77ddb8c82e25f5415))

**Full Changelog**: https://github.com/lbenevenuto/luiz-dk-sveltekit/compare/v1.10.6...v1.10.7

## [1.10.6](https://github.com/lbenevenuto/luiz-dk-sveltekit/compare/v1.10.5...v1.10.6) (2026-12-22)

### 🐛 Bug Fixes

* **deps:** update SvelteKit to 3.6.0 ([#115](https://github.com/lbenevenuto/luiz-dk-sveltekit/issues/115)) ([7557cf4](https://github.com/lbenevenuto/luiz-dk-sveltekit/commit/7557cf41eb043eb7d2dc154118e1104578075517))

**Full Changelog**: https://github.com/lbenevenuto/luiz-dk-sveltekit/compare/v1.10.5...v1.10.6

## [1.10.5](https://github.com/lbenevenuto/luiz-dk-sveltekit/compare/v1.10.4...v1.10.5) (2026-12-22)

### 🐛 Bug Fixes

* **build:** prepare for SvelteKit 3 ([#114](https://github.com/lbenevenuto/luiz-dk-sveltekit/issues/114)) ([dd6ecdb](https://github.com/lbenevenuto/luiz-dk-sveltekit/commit/dd6ecdb728590005007567b577dae42e7d249050))

**Full Changelog**: https://github.com/lbenevenuto/luiz-dk-sveltekit/compare/v1.10.4...v1.10.5

## [1.10.4](https://github.com/lbenevenuto/luiz-dk-sveltekit/compare/v1.10.3...v1.10.4) (2026-12-22)

### 🐛 Bug Fixes

* **deps:** update layercake to 11.0.0 ([#113](https://github.com/lbenevenuto/luiz-dk-sveltekit/issues/113)) ([7c33f13](https://github.com/lbenevenuto/luiz-dk-sveltekit/commit/7c33f13a9e64d5717758adaece3041e22f9ef1f5))

**Full Changelog**: https://github.com/lbenevenuto/luiz-dk-sveltekit/compare/v1.10.3...v1.10.4

## [1.10.3](https://github.com/lbenevenuto/luiz-dk-sveltekit/compare/v1.10.2...v1.10.3) (2026-12-22)

### 🐛 Bug Fixes

* **cloudflare:** update compatibility date to 2026-12-17 ([#112](https://github.com/lbenevenuto/luiz-dk-sveltekit/issues/112)) ([8cebd49](https://github.com/lbenevenuto/luiz-dk-sveltekit/commit/8cebd49467aaf0cada1ed3e339a0db702cfc2fad))

**Full Changelog**: https://github.com/lbenevenuto/luiz-dk-sveltekit/compare/v1.10.2...v1.10.3

## [1.10.2](https://github.com/lbenevenuto/luiz-dk-sveltekit/compare/v1.10.1...v1.10.2) (2026-12-22)

### 🐛 Bug Fixes

* **deps:** update wrangler to 4.177.0 ([#111](https://github.com/lbenevenuto/luiz-dk-sveltekit/issues/111)) ([4971d55](https://github.com/lbenevenuto/luiz-dk-sveltekit/commit/4971d5598df3a6e74395f3ea14d4a0470b517838))

**Full Changelog**: https://github.com/lbenevenuto/luiz-dk-sveltekit/compare/v1.10.1...v1.10.2

## [1.10.1](https://github.com/lbenevenuto/luiz-dk-sveltekit/compare/v1.10.0...v1.10.1) (2026-12-22)

### 🐛 Bug Fixes

* **deps:** update routine dependencies ([#110](https://github.com/lbenevenuto/luiz-dk-sveltekit/issues/110)) ([91d9ebc](https://github.com/lbenevenuto/luiz-dk-sveltekit/commit/91d9ebcc022d433b6a8a993f46226f9efba994b2))

**Full Changelog**: https://github.com/lbenevenuto/luiz-dk-sveltekit/compare/v1.10.0...v1.10.1

## [1.10.0](https://github.com/lbenevenuto/luiz-dk-sveltekit/compare/v1.9.3...v1.10.0) (2026-12-22)

### ✨ Features

* **ui:** redesign the site with a refined dark theme ([#109](https://github.com/lbenevenuto/luiz-dk-sveltekit/issues/109)) ([7d23f63](https://github.com/lbenevenuto/luiz-dk-sveltekit/commit/7d23f632c41ece3c1fc843aeaacaf3aa3a217b06))

**Full Changelog**: https://github.com/lbenevenuto/luiz-dk-sveltekit/compare/v1.9.3...v1.10.0

## [1.9.3](https://github.com/lbenevenuto/luiz-dk-sveltekit/compare/v1.9.2...v1.9.3) (2026-12-22)

### 🐛 Bug Fixes

* **admin:** confirm link deletion in a dialog ([#106](https://github.com/lbenevenuto/luiz-dk-sveltekit/issues/106)) ([15ed938](https://github.com/lbenevenuto/luiz-dk-sveltekit/commit/15ed93898bdb320d322c32fe3b53af4e1af5f9be))

**Full Changelog**: https://github.com/lbenevenuto/luiz-dk-sveltekit/compare/v1.9.2...v1.9.3

## [1.9.2](https://github.com/lbenevenuto/luiz-dk-sveltekit/compare/v1.9.1...v1.9.2) (2026-12-22)

### 🐛 Bug Fixes

* **sentry:** use the Cloudflare build of Sentry in production ([#108](https://github.com/lbenevenuto/luiz-dk-sveltekit/issues/108)) ([05c7ee1](https://github.com/lbenevenuto/luiz-dk-sveltekit/commit/05c7ee157323b94d4b51ecca9166138f7599752f))

**Full Changelog**: https://github.com/lbenevenuto/luiz-dk-sveltekit/compare/v1.9.1...v1.9.2

## [1.9.1](https://github.com/lbenevenuto/luiz-dk-sveltekit/compare/v1.9.0...v1.9.1) (2026-12-22)

### 🐛 Bug Fixes

* **admin:** delete a link only when its ID and short code match ([#107](https://github.com/lbenevenuto/luiz-dk-sveltekit/issues/107)) ([41fce10](https://github.com/lbenevenuto/luiz-dk-sveltekit/commit/41fce1010a63c9557ed434109cb9b8840ffa83db))

**Full Changelog**: https://github.com/lbenevenuto/luiz-dk-sveltekit/compare/v1.9.0...v1.9.1

## [1.9.0](https://github.com/lbenevenuto/luiz-dk-sveltekit/compare/v1.8.7...v1.9.0) (2026-12-21)

### ✨ Features

* **admin:** delete short links from the URL page ([#105](https://github.com/lbenevenuto/luiz-dk-sveltekit/issues/105)) ([17946ea](https://github.com/lbenevenuto/luiz-dk-sveltekit/commit/17946ea6ab5d7bfc3b4d2f867be244a3c43fea5c))

**Full Changelog**: https://github.com/lbenevenuto/luiz-dk-sveltekit/compare/v1.8.7...v1.9.0

## [1.8.7](https://github.com/lbenevenuto/luiz-dk-sveltekit/compare/v1.8.6...v1.8.7) (2026-12-21)

### 🐛 Bug Fixes

* readable headings, exact link targets, reusable expired codes, and release notes ([#104](https://github.com/lbenevenuto/luiz-dk-sveltekit/issues/104)) ([be74d9a](https://github.com/lbenevenuto/luiz-dk-sveltekit/commit/be74d9a693b2bd4e24ba1eb6eeffd747cfde04f4))

**Full Changelog**: https://github.com/lbenevenuto/luiz-dk-sveltekit/compare/v1.8.6...v1.8.7

## [1.8.6](https://github.com/lbenevenuto/luiz-dk-sveltekit/compare/v1.8.5...v1.8.6) (2026-12-07)

**Full Changelog**: https://github.com/lbenevenuto/luiz-dk-sveltekit/compare/v1.8.5...v1.8.6

## [1.8.5](https://github.com/lbenevenuto/luiz-dk-sveltekit/compare/v1.8.4...v1.8.5) (2026-11-22)

**Full Changelog**: https://github.com/lbenevenuto/luiz-dk-sveltekit/compare/v1.8.4...v1.8.5

## [1.8.4](https://github.com/lbenevenuto/luiz-dk-sveltekit/compare/v1.8.3...v1.8.4) (2026-11-22)

**Full Changelog**: https://github.com/lbenevenuto/luiz-dk-sveltekit/compare/v1.8.3...v1.8.4

## [1.8.3](https://github.com/lbenevenuto/luiz-dk-sveltekit/compare/v1.8.2...v1.8.3) (2026-11-22)

**Full Changelog**: https://github.com/lbenevenuto/luiz-dk-sveltekit/compare/v1.8.2...v1.8.3

## [1.8.2](https://github.com/lbenevenuto/luiz-dk-sveltekit/compare/v1.8.1...v1.8.2) (2026-11-11)

**Full Changelog**: https://github.com/lbenevenuto/luiz-dk-sveltekit/compare/v1.8.1...v1.8.2

## [1.8.1](https://github.com/lbenevenuto/luiz-dk-sveltekit/compare/v1.8.0...v1.8.1) (2026-11-05)

**Full Changelog**: https://github.com/lbenevenuto/luiz-dk-sveltekit/compare/v1.8.0...v1.8.1

## [1.8.0](https://github.com/lbenevenuto/luiz-dk-sveltekit/compare/v1.7.1...v1.8.0) (2026-11-05)

**Full Changelog**: https://github.com/lbenevenuto/luiz-dk-sveltekit/compare/v1.7.1...v1.8.0

## [1.7.1](https://github.com/lbenevenuto/luiz-dk-sveltekit/compare/v1.7.0...v1.7.1) (2026-11-05)

**Full Changelog**: https://github.com/lbenevenuto/luiz-dk-sveltekit/compare/v1.7.0...v1.7.1

## [1.7.0](https://github.com/lbenevenuto/luiz-dk-sveltekit/compare/v1.6.20...v1.7.0) (2026-11-05)

**Full Changelog**: https://github.com/lbenevenuto/luiz-dk-sveltekit/compare/v1.6.20...v1.7.0

## [1.6.20](https://github.com/lbenevenuto/luiz-dk-sveltekit/compare/v1.6.19...v1.6.20) (2026-11-05)

**Full Changelog**: https://github.com/lbenevenuto/luiz-dk-sveltekit/compare/v1.6.19...v1.6.20

## [1.6.19](https://github.com/lbenevenuto/luiz-dk-sveltekit/compare/v1.6.18...v1.6.19) (2026-11-05)

**Full Changelog**: https://github.com/lbenevenuto/luiz-dk-sveltekit/compare/v1.6.18...v1.6.19

## [1.6.18](https://github.com/lbenevenuto/luiz-dk-sveltekit/compare/v1.6.17...v1.6.18) (2026-11-04)

**Full Changelog**: https://github.com/lbenevenuto/luiz-dk-sveltekit/compare/v1.6.17...v1.6.18

## [1.6.17](https://github.com/lbenevenuto/luiz-dk-sveltekit/compare/v1.6.16...v1.6.17) (2026-11-02)

**Full Changelog**: https://github.com/lbenevenuto/luiz-dk-sveltekit/compare/v1.6.16...v1.6.17

## [1.6.16](https://github.com/lbenevenuto/luiz-dk-sveltekit/compare/v1.6.15...v1.6.16) (2026-10-26)

**Full Changelog**: https://github.com/lbenevenuto/luiz-dk-sveltekit/compare/v1.6.15...v1.6.16

## [1.6.15](https://github.com/lbenevenuto/luiz-dk-sveltekit/compare/v1.6.14...v1.6.15) (2026-10-01)

**Full Changelog**: https://github.com/lbenevenuto/luiz-dk-sveltekit/compare/v1.6.14...v1.6.15

## [1.6.14](https://github.com/lbenevenuto/luiz-dk-sveltekit/compare/v1.6.13...v1.6.14) (2026-08-19)

**Full Changelog**: https://github.com/lbenevenuto/luiz-dk-sveltekit/compare/v1.6.13...v1.6.14

## [1.6.13](https://github.com/lbenevenuto/luiz-dk-sveltekit/compare/v1.6.12...v1.6.13) (2026-08-19)

**Full Changelog**: https://github.com/lbenevenuto/luiz-dk-sveltekit/compare/v1.6.12...v1.6.13

## [1.6.12](https://github.com/lbenevenuto/luiz-dk-sveltekit/compare/v1.6.11...v1.6.12) (2026-07-28)

**Full Changelog**: https://github.com/lbenevenuto/luiz-dk-sveltekit/compare/v1.6.11...v1.6.12

## [1.6.11](https://github.com/lbenevenuto/luiz-dk-sveltekit/compare/v1.6.10...v1.6.11) (2026-07-23)

**Full Changelog**: https://github.com/lbenevenuto/luiz-dk-sveltekit/compare/v1.6.10...v1.6.11

## [1.6.10](https://github.com/lbenevenuto/luiz-dk-sveltekit/compare/v1.6.9...v1.6.10) (2026-07-23)

**Full Changelog**: https://github.com/lbenevenuto/luiz-dk-sveltekit/compare/v1.6.9...v1.6.10

## [1.6.9](https://github.com/lbenevenuto/luiz-dk-sveltekit/compare/v1.6.8...v1.6.9) (2026-07-06)

**Full Changelog**: https://github.com/lbenevenuto/luiz-dk-sveltekit/compare/v1.6.8...v1.6.9

## [1.6.8](https://github.com/lbenevenuto/luiz-dk-sveltekit/compare/v1.6.7...v1.6.8) (2026-06-30)

**Full Changelog**: https://github.com/lbenevenuto/luiz-dk-sveltekit/compare/v1.6.7...v1.6.8

## [1.6.7](https://github.com/lbenevenuto/luiz-dk-sveltekit/compare/v1.6.6...v1.6.7) (2026-06-29)

**Full Changelog**: https://github.com/lbenevenuto/luiz-dk-sveltekit/compare/v1.6.6...v1.6.7

## [1.6.6](https://github.com/lbenevenuto/luiz-dk-sveltekit/compare/v1.6.5...v1.6.6) (2026-06-29)

**Full Changelog**: https://github.com/lbenevenuto/luiz-dk-sveltekit/compare/v1.6.5...v1.6.6

## [1.6.5](https://github.com/lbenevenuto/luiz-dk-sveltekit/compare/v1.6.4...v1.6.5) (2026-06-29)

**Full Changelog**: https://github.com/lbenevenuto/luiz-dk-sveltekit/compare/v1.6.4...v1.6.5

## [1.6.4](https://github.com/lbenevenuto/luiz-dk-sveltekit/compare/v1.6.3...v1.6.4) (2026-06-29)

**Full Changelog**: https://github.com/lbenevenuto/luiz-dk-sveltekit/compare/v1.6.3...v1.6.4

## [1.6.3](https://github.com/lbenevenuto/luiz-dk-sveltekit/compare/v1.6.2...v1.6.3) (2026-06-29)

**Full Changelog**: https://github.com/lbenevenuto/luiz-dk-sveltekit/compare/v1.6.2...v1.6.3

## [1.6.2](https://github.com/lbenevenuto/luiz-dk-sveltekit/compare/v1.6.1...v1.6.2) (2026-06-29)

### 👷 CI/CD

* add weekly Claude dependency-updates workflow ([#26](https://github.com/lbenevenuto/luiz-dk-sveltekit/issues/26)) ([604fbc6](https://github.com/lbenevenuto/luiz-dk-sveltekit/commit/604fbc6f948b0d404b469ebfae5bfd76b2936509))

**Full Changelog**: https://github.com/lbenevenuto/luiz-dk-sveltekit/compare/v1.6.1...v1.6.2

## [1.6.1](https://github.com/lbenevenuto/luiz-dk-sveltekit/compare/v1.6.0...v1.6.1) (2026-05-29)

### 📝 Documentation

* **agents:** update AGENTS.md with architecture notes and corrected hooks chain ([5fd23cc](https://github.com/lbenevenuto/luiz-dk-sveltekit/commit/5fd23ccd5b6caf8848364532a6c10b09354bcd13))

**Full Changelog**: https://github.com/lbenevenuto/luiz-dk-sveltekit/compare/v1.6.0...v1.6.1

## [1.6.0](https://github.com/lbenevenuto/luiz-dk-sveltekit/compare/v1.5.3...v1.6.0) (2026-05-05)

### ✨ Features

* **config:** split preview and production env in wrangler ([563344d](https://github.com/lbenevenuto/luiz-dk-sveltekit/commit/563344d5b710a4127485ad808c2539d9ef7e7471))

**Full Changelog**: https://github.com/lbenevenuto/luiz-dk-sveltekit/compare/v1.5.3...v1.6.0

## [1.5.3](https://github.com/lbenevenuto/luiz-dk-sveltekit/compare/v1.5.2...v1.5.3) (2026-05-05)

### 🔧 Chores

* **deps:** bump dependencies 2026-05-05 ([f70a4a5](https://github.com/lbenevenuto/luiz-dk-sveltekit/commit/f70a4a582c06b17bf7a28c74cce3aba55b9025c8))
* **deps:** pin wrangler to 4.85.0 ([46f24ad](https://github.com/lbenevenuto/luiz-dk-sveltekit/commit/46f24ad38b5a53c5ca3eb93cb709bf24d7d2d855))

**Full Changelog**: https://github.com/lbenevenuto/luiz-dk-sveltekit/compare/v1.5.2...v1.5.3

## [1.5.2](https://github.com/lbenevenuto/luiz-dk-sveltekit/compare/v1.5.1...v1.5.2) (2026-05-05)

### 📝 Documentation

* **agents:** update AGENTS.md with verified tooling and workflow details ([02aab34](https://github.com/lbenevenuto/luiz-dk-sveltekit/commit/02aab3422480b281e56a05b13b634df5c52552a9))

**Full Changelog**: https://github.com/lbenevenuto/luiz-dk-sveltekit/compare/v1.5.1...v1.5.2

## [1.5.1](https://github.com/lbenevenuto/luiz-dk-sveltekit/compare/v1.5.0...v1.5.1) (2026-04-26)

### 🔧 Chores

* **deps:** bump dependencies 2026-04-26 ([84f9e89](https://github.com/lbenevenuto/luiz-dk-sveltekit/commit/84f9e893820c63440f310772f00327e35d06f2a9))

**Full Changelog**: https://github.com/lbenevenuto/luiz-dk-sveltekit/compare/v1.5.0...v1.5.1

## [1.5.0](https://github.com/lbenevenuto/luiz-dk-sveltekit/compare/v1.4.1...v1.5.0) (2026-04-05)

### ✨ Features

* **admin:** add URL management, paginated analytics log, and TanStack Table ([05ac634](https://github.com/lbenevenuto/luiz-dk-sveltekit/commit/05ac6343ddde7559ff35353ee45b8da7b1a7c729))

### 🐛 Bug Fixes

* **admin:** address Copilot review feedback ([b54a7e8](https://github.com/lbenevenuto/luiz-dk-sveltekit/commit/b54a7e873a10ab3800aadb7bcba2a74ece13318b))
* **analytics:** align log filter with chart filter state ([a98f980](https://github.com/lbenevenuto/luiz-dk-sveltekit/commit/a98f980dc7f74986939a91be2648e3be84eaff42))

**Full Changelog**: https://github.com/lbenevenuto/luiz-dk-sveltekit/compare/v1.4.1...v1.5.0

## [1.4.1](https://github.com/lbenevenuto/luiz-dk-sveltekit/compare/v1.4.0...v1.4.1) (2026-04-05)

### 🐛 Bug Fixes

* **auth:** preserve redirect URL after OAuth sign-in ([b695ef4](https://github.com/lbenevenuto/luiz-dk-sveltekit/commit/b695ef4f2e5404da70c7141a5a5eb2530ceddd9d))

**Full Changelog**: https://github.com/lbenevenuto/luiz-dk-sveltekit/compare/v1.4.0...v1.4.1

## [1.4.0](https://github.com/lbenevenuto/luiz-dk-sveltekit/compare/v1.3.2...v1.4.0) (2026-04-05)

### ✨ Features

* **admin:** add URL query/filter page ([6b78da9](https://github.com/lbenevenuto/luiz-dk-sveltekit/commit/6b78da9e80ae39ea10b4f1ef613d092e3c1312fd))

**Full Changelog**: https://github.com/lbenevenuto/luiz-dk-sveltekit/compare/v1.3.2...v1.4.0

## [1.3.2](https://github.com/lbenevenuto/luiz-dk-sveltekit/compare/v1.3.1...v1.3.2) (2026-04-05)

### ♻️ Refactoring

* **db:** remove redundant return await in url queries ([440fd1f](https://github.com/lbenevenuto/luiz-dk-sveltekit/commit/440fd1fdc80936e2de0b5f0b04ea297fbb61359a))

**Full Changelog**: https://github.com/lbenevenuto/luiz-dk-sveltekit/compare/v1.3.1...v1.3.2

## [1.3.1](https://github.com/lbenevenuto/luiz-dk-sveltekit/compare/v1.3.0...v1.3.1) (2026-04-05)

### 🐛 Bug Fixes

* **ci:** add branch, commit hash, and message to Pages deploy ([c3cc570](https://github.com/lbenevenuto/luiz-dk-sveltekit/commit/c3cc570d9b5f784f72e40fb73bd76fbcc5be9a22))

**Full Changelog**: https://github.com/lbenevenuto/luiz-dk-sveltekit/compare/v1.3.0...v1.3.1

## [1.3.0](https://github.com/lbenevenuto/luiz-dk-sveltekit/compare/v1.2.7...v1.3.0) (2026-04-05)

### ✨ Features

* **charts:** migrate from Chart.js to LayerCake with interactive SVG charts ([e81a289](https://github.com/lbenevenuto/luiz-dk-sveltekit/commit/e81a289dcaf80dd222548f22683b8d0d27efdde7))

### 🐛 Bug Fixes

* **charts:** improve a11y and security from Copilot review ([2dffc02](https://github.com/lbenevenuto/luiz-dk-sveltekit/commit/2dffc025101c243b36894a65a5b273674155608a))

**Full Changelog**: https://github.com/lbenevenuto/luiz-dk-sveltekit/compare/v1.2.7...v1.3.0

## [1.2.7](https://github.com/lbenevenuto/luiz-dk-sveltekit/compare/v1.2.6...v1.2.7) (2026-04-04)

### 🐛 Bug Fixes

* **ci:** use bunx to run wrangler in deploy workflow ([69db212](https://github.com/lbenevenuto/luiz-dk-sveltekit/commit/69db212eaadd593c2fc8c754c252d351f9014333))

**Full Changelog**: https://github.com/lbenevenuto/luiz-dk-sveltekit/compare/v1.2.6...v1.2.7

## [1.2.6](https://github.com/lbenevenuto/luiz-dk-sveltekit/compare/v1.2.5...v1.2.6) (2026-04-04)

### 🐛 Bug Fixes

* **ci:** use RELEASE_TOKEN for semantic-release to trigger deploy ([86432c1](https://github.com/lbenevenuto/luiz-dk-sveltekit/commit/86432c117c3e1328490ceaa19a14617d09b36a29))

**Full Changelog**: https://github.com/lbenevenuto/luiz-dk-sveltekit/compare/v1.2.5...v1.2.6

## [1.2.5](https://github.com/lbenevenuto/luiz-dk-sveltekit/compare/v1.2.4...v1.2.5) (2026-04-04)

### ♻️ Refactoring

* **ci:** extract shared setup into composite action ([da0db4a](https://github.com/lbenevenuto/luiz-dk-sveltekit/commit/da0db4ac863973d50a2f14f5f964df4c07dae545))

**Full Changelog**: https://github.com/lbenevenuto/luiz-dk-sveltekit/compare/v1.2.4...v1.2.5

## [1.2.4](https://github.com/lbenevenuto/luiz-dk-sveltekit/compare/v1.2.3...v1.2.4) (2026-04-04)

### 🐛 Bug Fixes

* **ci:** add blank line before Full Changelog link in release notes ([43b1bf2](https://github.com/lbenevenuto/luiz-dk-sveltekit/commit/43b1bf26739ca07fd390afe6fc660c1e19a52c18))

**Full Changelog**: https://github.com/lbenevenuto/luiz-dk-sveltekit/compare/v1.2.3...v1.2.4

## [1.2.3](https://github.com/lbenevenuto/luiz-dk-sveltekit/compare/v1.2.2...v1.2.3) (2026-04-04)

### 🐛 Bug Fixes

* **ci:** simplify release notes and restore Full Changelog link ([7620137](https://github.com/lbenevenuto/luiz-dk-sveltekit/commit/76201376817e0835205e419468ee8a8731b0996b))
**Full Changelog**: https://github.com/lbenevenuto/luiz-dk-sveltekit/compare/v1.2.2...v1.2.3

## [1.2.2](https://github.com/lbenevenuto/luiz-dk-sveltekit/compare/v1.2.1...v1.2.2) (2026-04-04)

### 🐛 Bug Fixes

* **ci:** recreate release with generate-notes for contributor avatars ([ca7af2d](https://github.com/lbenevenuto/luiz-dk-sveltekit/commit/ca7af2d27d4caf6f8d40fbfe2e5217ecd726a4ee))

## [1.2.1](https://github.com/lbenevenuto/luiz-dk-sveltekit/compare/v1.2.0...v1.2.1) (2026-04-04)

### 🐛 Bug Fixes

* **ci:** use GitHub API for contributor avatars in releases ([687af66](https://github.com/lbenevenuto/luiz-dk-sveltekit/commit/687af661f11b8131fce9705d6259587d4291270d))

## [1.2.0](https://github.com/lbenevenuto/luiz-dk-sveltekit/compare/v1.1.0...v1.2.0) (2026-04-04)

### ✨ Features

* **ci:** add PR links and contributor avatars to release notes ([725ce72]())

**Full Changelog**: https://github.com/lbenevenuto/luiz-dk-sveltekit/compare/v1.1.0...v1.2.0

## [1.1.0](https://github.com/lbenevenuto/luiz-dk-sveltekit/compare/v1.0.0...v1.1.0) (2026-04-04)

### ✨ Features

* **ci:** add contributors and full changelog to GitHub releases ([2a42c25](https://github.com/lbenevenuto/luiz-dk-sveltekit/commit/2a42c25c83d43924ff8f1760c0b5f3480d091d48))

**Full Changelog**: https://github.com/lbenevenuto/luiz-dk-sveltekit/compare/v1.0.0...v1.1.0

## 1.0.0 (2026-04-04)

### ✨ Features

* **layout:** add footer with nav links and copyright ([e1b9085](https://github.com/lbenevenuto/luiz-dk-sveltekit/commit/e1b90853232c34546bbe5fcd3983319e125b5477))
* add GEMINI.md as a pointer to AGENTS.md ([809851e](https://github.com/lbenevenuto/luiz-dk-sveltekit/commit/809851e76e46b8736a50bd45cf839f952ab608c3))
* add more logs ([c52703b](https://github.com/lbenevenuto/luiz-dk-sveltekit/commit/c52703bfaf27b23b89fbadd4e6e3af74c7a08ad6))
* **ci:** add semantic-release with changelog and GitHub releases ([ae2d4db](https://github.com/lbenevenuto/luiz-dk-sveltekit/commit/ae2d4db8439f8d5f8d9d26dd6e1d478805c9bc65))
* add validation utilities and improve logging/security ([17bd8d0](https://github.com/lbenevenuto/luiz-dk-sveltekit/commit/17bd8d0b46a22473c0af8c5d18869328286ea2e9))
* added drizzle prod config ([2dba8c4](https://github.com/lbenevenuto/luiz-dk-sveltekit/commit/2dba8c4beed16f8f0ce0b4d43ff1f6ba78e55eb6))
* added initial dashboard ([5349251](https://github.com/lbenevenuto/luiz-dk-sveltekit/commit/5349251efd5506b3da14872b4a313530fdd4a0ed))
* added mobile menu ([c657307](https://github.com/lbenevenuto/luiz-dk-sveltekit/commit/c657307d7e92217df48a470861ca8dbc4720d5ce))
* added opencode agent ([afdec9f](https://github.com/lbenevenuto/luiz-dk-sveltekit/commit/afdec9fd25c72ee687b22db8aa928f899b9a238a))
* added the skeleton fot DO ([82309be](https://github.com/lbenevenuto/luiz-dk-sveltekit/commit/82309be82e8458321ea4a5179e31cbef6785a77b))
* bump versions ([e1ca0d9](https://github.com/lbenevenuto/luiz-dk-sveltekit/commit/e1ca0d9e6d998768e04d9379a89aa06068e293d7))
* bump versions ([6d8306f](https://github.com/lbenevenuto/luiz-dk-sveltekit/commit/6d8306f8be4a0dd59f1ec808d9d1693b233a762d))
* bump versions ([1bc2437](https://github.com/lbenevenuto/luiz-dk-sveltekit/commit/1bc2437701f36b54ebc23a727a4b40a8f680751e))
* **devops:** bump versions ([66c22bc](https://github.com/lbenevenuto/luiz-dk-sveltekit/commit/66c22bc8d19559b8a453e6e89b502737d16530ac))
* clerk initial implementation ([2060e24](https://github.com/lbenevenuto/luiz-dk-sveltekit/commit/2060e24cb5aeb5d61e9237bc11b9c6f186e35980))
* **docs:** condense AGENTS.md and add verification requirements ([d633469](https://github.com/lbenevenuto/luiz-dk-sveltekit/commit/d633469c84c208773a24645ef64a25de8eaf5b1f))
* implement role-based dashboards and analytics filtering ([8013b5a](https://github.com/lbenevenuto/luiz-dk-sveltekit/commit/8013b5a92b0d7f6277be037d9568e5f25b3f6142))
* improve admin navigation with layout tabs ([76d148f](https://github.com/lbenevenuto/luiz-dk-sveltekit/commit/76d148f40479a0e26806519d9b4139712f8a12b1))
* initial sentry config ([6a9fd01](https://github.com/lbenevenuto/luiz-dk-sveltekit/commit/6a9fd01130751ce92945d79d4c600196caa80fef))
* initial sentry config ([6b32fb7](https://github.com/lbenevenuto/luiz-dk-sveltekit/commit/6b32fb7dcdd42dba9b18de188f2fbe9018e45628))
* optimize hashids caching and fix FormInput ID binding ([076ce1e](https://github.com/lbenevenuto/luiz-dk-sveltekit/commit/076ce1eb293c83e2291a9b797910eff62d368811))
* sentry config ([b8b60b7](https://github.com/lbenevenuto/luiz-dk-sveltekit/commit/b8b60b7d34079c10dba53f0d633d6ad6fa49b8bf))
* updated ([c4b77a3](https://github.com/lbenevenuto/luiz-dk-sveltekit/commit/c4b77a3701533ef072686fdba5e8c0c6c2ab4ff6))
* updated ([1a6a9ff](https://github.com/lbenevenuto/luiz-dk-sveltekit/commit/1a6a9ff0c3b9a1664eaa310a8853bd25458f581e))
* updated ([9fbf2bc](https://github.com/lbenevenuto/luiz-dk-sveltekit/commit/9fbf2bc8858f1880489ba063308c3d9ca4108095))
* updated ([67457c8](https://github.com/lbenevenuto/luiz-dk-sveltekit/commit/67457c839e37bd5b7b4093cee6aeae4842214996))
* updated analytics dashboard ([bcc0a2b](https://github.com/lbenevenuto/luiz-dk-sveltekit/commit/bcc0a2b6028c40da5245a2eb27a63c83171fd5ba))
* use email as fallback when user name is missing ([808eac1](https://github.com/lbenevenuto/luiz-dk-sveltekit/commit/808eac1e24ba7b063f99607a12b10870edfac353))

### 🐛 Bug Fixes

* add loading state to social login buttons ([d0f5365](https://github.com/lbenevenuto/luiz-dk-sveltekit/commit/d0f536561cd5a2ecc6326434ba3db361f525285a))
* **ci:** add Node.js setup for semantic-release compatibility ([68db1d9](https://github.com/lbenevenuto/luiz-dk-sveltekit/commit/68db1d9457c493692c9479ba3ba67012b29c0ba3))
* add zod to vite ssr.noExternal to resolve test failures ([71a1c34](https://github.com/lbenevenuto/luiz-dk-sveltekit/commit/71a1c3457f1fe1b8a4ef208976e76ed79e036e38))
* ci ([e994fa4](https://github.com/lbenevenuto/luiz-dk-sveltekit/commit/e994fa4c2d1b151de7ce266d8a7f8de93ed9e7dc))
* format ([b771136](https://github.com/lbenevenuto/luiz-dk-sveltekit/commit/b7711361dd698823022ea38db7b72f6652769184))
* **layout:** guard Clerk init and script tag on both publishableKey and frontendApi ([ad2f67f](https://github.com/lbenevenuto/luiz-dk-sveltekit/commit/ad2f67f7e8b57ceba2109b121cfd1d9c5d455941))
* **server:** harden redirect cache, logging, auth, and webhook handling ([76ba4ad](https://github.com/lbenevenuto/luiz-dk-sveltekit/commit/76ba4ad210c48112882c68ea06c17c46ee9bd913))
* improve analytics dashboard header layout ([948a080](https://github.com/lbenevenuto/luiz-dk-sveltekit/commit/948a080c59cbf02c0cb69d18ab5e19624a64d50b))
* **shorten:** preserve URL hash fragments during normalization ([0459581](https://github.com/lbenevenuto/luiz-dk-sveltekit/commit/0459581a01f2b881704f221d71eab63b27f5b8f3)), closes [#section-name](https://github.com/lbenevenuto/luiz-dk-sveltekit/issues/section-name)
* replace any types with Clerk interfaces and adopt structured logging ([ace45f4](https://github.com/lbenevenuto/luiz-dk-sveltekit/commit/ace45f4f35517bbe9c7e6083ad6cbfc0f346ec54))
* restore flex layout to analytics header ([3a3b3a6](https://github.com/lbenevenuto/luiz-dk-sveltekit/commit/3a3b3a6dd7ce92ba369b0cae4419bb06b4eb5c6f))
* sanitize user object in analytics loader to prevent serialization error ([9bb35f7](https://github.com/lbenevenuto/luiz-dk-sveltekit/commit/9bb35f74fc8b9c65497ed753f909dac104f1dacb))
* sentry ([4815d0c](https://github.com/lbenevenuto/luiz-dk-sveltekit/commit/4815d0c85f2d568a1a80a0180564f53ee11a3056))
* **deps:** update dependencies in package.json ([f39e1f9](https://github.com/lbenevenuto/luiz-dk-sveltekit/commit/f39e1f9199366bd96be0144e9953146c3986425d))
* **ci:** use Node LTS instead of .node-version for release job ([431343e](https://github.com/lbenevenuto/luiz-dk-sveltekit/commit/431343eecf330ab74d47e9617d771f0c333de5b5))

### 📝 Documentation

* add AGENTS.md with coding guidelines for AI agents ([169624d](https://github.com/lbenevenuto/luiz-dk-sveltekit/commit/169624d2a52164db3f2150f09e002ae721db2bb9))
* add CLAUDE.md for guidance on repository workflows and coding standards ([448f7e6](https://github.com/lbenevenuto/luiz-dk-sveltekit/commit/448f7e68bee1705577a9ca2981f4ad99c7ab2083))
* add semantic-release commit convention to AGENTS.md ([27c2f26](https://github.com/lbenevenuto/luiz-dk-sveltekit/commit/27c2f26b88779cd8967a2033b5a31140e6a2c4c6))
* fix inaccuracies and add missing details in AGENTS.md ([d50de46](https://github.com/lbenevenuto/luiz-dk-sveltekit/commit/d50de46b26c9e3c566c9baf42a25b6d51396c22e))
* improve AGENTS.md with stricter rules and concise structure ([9ca42ee](https://github.com/lbenevenuto/luiz-dk-sveltekit/commit/9ca42eee57799e3c8f1c610b79b7a698c33f640d))
* update AGENTS.md with zod import path and sync rule ([2fa13ad](https://github.com/lbenevenuto/luiz-dk-sveltekit/commit/2fa13ad75efbe761bc602070c2ae10d9ac7243b7))

### ♻️ Refactoring

* **db:** clean up DAL layer and remove redundancies ([64e29ae](https://github.com/lbenevenuto/luiz-dk-sveltekit/commit/64e29ae280859e2da04f72f5c22f130573e7e95b))
* **db:** extract URL queries into dedicated DAL module ([386f5e8](https://github.com/lbenevenuto/luiz-dk-sveltekit/commit/386f5e8d01979ca7ba2a7bb396c3ba9f566ac19a))
* harden auth and API flows and centralize analytics ([18c25ce](https://github.com/lbenevenuto/luiz-dk-sveltekit/commit/18c25ce41e0c65fb14f33ced9866825c077d1405))
* inject db parameter into createShortUrl and simplify dedup logic ([87c1eb4](https://github.com/lbenevenuto/luiz-dk-sveltekit/commit/87c1eb47af83c5d6cbab2eac288f45f3575363d0))
* migrate route handlers to use DAL and typed db from locals ([9b3a21d](https://github.com/lbenevenuto/luiz-dk-sveltekit/commit/9b3a21dfd81e54d000538a13d49e6c1632ca990b))
* **db:** replace DrizzleClient union type with BaseSQLiteDatabase ([22b1d93](https://github.com/lbenevenuto/luiz-dk-sveltekit/commit/22b1d930ed0ef5d026180312379a7ff0d7587701))
* simplify zod imports from zod/v4 to zod ([856a65c](https://github.com/lbenevenuto/luiz-dk-sveltekit/commit/856a65c04c60ba43b9b2c07e721dcb531f3bcdd0))

### ✅ Tests

* **analytics:** cover both dev and production branches for missing credentials ([ff9163b](https://github.com/lbenevenuto/luiz-dk-sveltekit/commit/ff9163bf79a2c24a691bf2e79d706aa800942b84))
* **clerk:** use fake timers for deterministic polling tests ([605abb4](https://github.com/lbenevenuto/luiz-dk-sveltekit/commit/605abb464fa3f5ce76ff3ad3aa7c79581dd5edd4))

### 👷 CI/CD

* provide dummy env vars for Typecheck and Build steps ([c87b024](https://github.com/lbenevenuto/luiz-dk-sveltekit/commit/c87b024a34d645707e2ceb86dd3221efc999c08e))

### 🔧 Chores

* add husky and lint-staged ([e0a0333](https://github.com/lbenevenuto/luiz-dk-sveltekit/commit/e0a03330bbcc7bc4fac88754eb5c2d40ab7085fa))
* clean up .gitignore for Cloudflare-only project ([543af6e](https://github.com/lbenevenuto/luiz-dk-sveltekit/commit/543af6ee6f543a6346096412533c4a793dc71ba9))
* downgrade typescript to ~5.9.2 for svelte-check compatibility ([3423166](https://github.com/lbenevenuto/luiz-dk-sveltekit/commit/3423166ad2e56e3502b8ea7aa64cc597cc7a0310))
* update dependencies ([f415195](https://github.com/lbenevenuto/luiz-dk-sveltekit/commit/f415195d83b8d2153aec20c0a972864a5514ddb8))
* Update various dependencies and remove the CONTRIBUTING.md file. ([20156e4](https://github.com/lbenevenuto/luiz-dk-sveltekit/commit/20156e40cc91db0322b9340cd33e60a70c742b18))

### 💄 Styles

* fix formatting in ci.yml ([3792974](https://github.com/lbenevenuto/luiz-dk-sveltekit/commit/3792974824abcd55a89e3706bae7f1b50b2919ea))
* fix formatting in IMPROVEMENTS.md ([650a660](https://github.com/lbenevenuto/luiz-dk-sveltekit/commit/650a660e766861b87219f3bf37941e148fb83e2b))
