# Changelog

Every merge into `master`, newest first. The release workflow writes this file, and `RELEASE.md`
explains how. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/).

## [0.5.0](https://github.com/markchesterdanday10/syllabus-admin-ui/compare/v0.4.3...v0.5.0) - 2027-01-01

**Merged [#21](https://github.com/markchesterdanday10/syllabus-admin-ui/pull/21):** feat(ssr): render every page on the server\
Branch `feat/server-side-rendering` · Commit [`4c07889`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/4c078899930920d031db25ff2ad5f053071c1b8f6dae84f32cf87ee3e25b100b) · Author [@markchesterdanday10](https://github.com/markchesterdanday10)

### Added

- **ssr:** render the public pages on the server ([`13fcfa1`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/13fcfa150cc27c1e2c428b8abcedffd0db15c09fea238fab0b43e11ed7cde946))
- **ssr:** render the pages of signed-in users on the server ([`82aa9a8`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/82aa9a8478d219ccdffc03fc31272e00ba4c80716bd54756b084b66d48f7076b))

### Changed

- **mocks:** let the mock API answer on the server too ([`1f46f82`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/1f46f82008fd45080eb59e4495c27e6583045b21d2285e69e88fabb714365aba))
- **mocks:** ask for an image instead of a script ([`4c07889`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/4c078899930920d031db25ff2ad5f053071c1b8f6dae84f32cf87ee3e25b100b))

## [0.4.3](https://github.com/markchesterdanday10/syllabus-admin-ui/compare/v0.4.2...v0.4.3) - 2027-01-01

**Merged [#20](https://github.com/markchesterdanday10/syllabus-admin-ui/pull/20):** skill(angular): installed angular skills\
Branch `agent/angular-skills` · Commit [`c2f1ebc`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/c2f1ebccb01d27b2a8d8d8abcd0f62cd62d45082af26d11c79239368c35658e8) · Author [@markchesterdanday10](https://github.com/markchesterdanday10)

### Changed

- **angular:** installed angular skills ([`c2f1ebc`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/c2f1ebccb01d27b2a8d8d8abcd0f62cd62d45082af26d11c79239368c35658e8))

## [0.4.2](https://github.com/markchesterdanday10/syllabus-admin-ui/compare/v0.4.1...v0.4.2) - 2027-01-01

**Merged [#19](https://github.com/markchesterdanday10/syllabus-admin-ui/pull/19):** skill(supabase): installed supabase skills\
Branch `agent/supbase-agent-skills` · Commit [`9b97b48`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/9b97b485ef5406fb68381b08bfc2626e36e48881da0ef436e03c6d7e1cb96665) · Author [@markchesterdanday10](https://github.com/markchesterdanday10)

### Changed

- **supabase:** installed supabase skills ([`9b97b48`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/9b97b485ef5406fb68381b08bfc2626e36e48881da0ef436e03c6d7e1cb96665))

## [0.4.1](https://github.com/markchesterdanday10/syllabus-admin-ui/compare/v0.4.0...v0.4.1) - 2027-01-01

**Merged [#18](https://github.com/markchesterdanday10/syllabus-admin-ui/pull/18):** refactor: give every component its own folder, files and older Angular names\
Branch `feat/component-restructure` · Commit [`13814ee`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/13814ee69562df6d62f758767143b0fff4d0d8fb2d70dd0af06a2acc7d07cfe4) · Author [@markchesterdanday10](https://github.com/markchesterdanday10)

### Changed

- **forms:** split the submit button into its own folder ([`4cbe243`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/4cbe2432d31a8b07a1bf2082b5c7089585d0cd3ff6cea7c2337a33726dee3259))
- **forms:** split the form actions into their own folder ([`71652f7`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/71652f79f00721dc1a1e10ff97dace1338380f8b1cb23e5b26d9c57108d2ba1a))
- **select:** split the select field and share its option type ([`fd6ec74`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/fd6ec74ef0fc6448a21a9f10d8adc4b6c1ecfcf9ad3f18beba3d7af284b8cc38))
- **forms:** share the password lengths as constants ([`53cdff4`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/53cdff4d6958ce8a840e6b5c9a47289752553aee2f8dc520aad44ff08f5c06f0))
- **auth:** share the reviewer roles as a constant ([`246ad1b`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/246ad1b3c7b4bda5efaf51af1c53672a715a3a1092b0240d2c0567efeca284c7))
- **theme:** move the constants and the type out of the service ([`bdd3257`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/bdd32570edd6ec535fda0ce75e3efa876f8023d3f5d946c80454625acf8d4eb9))
- **data-table:** share the interfaces of the table ([`2ac5a83`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/2ac5a831e3a6565c2c15670572370c37bcfc39deadc8742c55ac26a4390cd60e))
- **ui:** move the template of the breadcrumb separator to its own file ([`693ea89`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/693ea89ce4bc9de43b2220358220e5d3a2775789bcd627f8c10e83a0c5cb3fcf))
- **ui:** move the variants and the type out of the button ([`960708f`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/960708f784426ae7c3aed353e8db55c922af10272935302b36f960312fc64ebb))
- **ui:** split the dialog into separate files ([`778fb5b`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/778fb5bf74510f2e0c925c6d9feec8f7b2becaef6db7fad04615899154510e7c))
- **ui:** split the dropdown menu into separate files ([`3d9e605`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/3d9e6053040f5ea1026538d782ba8382ae0f13e9745c08e0a2ac95556632d1a4))
- **ui:** split the field into separate files ([`3ce3f76`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/3ce3f7604873ed49c48880e32dcf63aed7fdcb43454d76046d0c44686899ec15))
- **ui:** split the input group into separate files ([`32c0fca`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/32c0fca5772ac54385e1f86809cae5b94281f6f8f13d2b5897fca9f35bde7438))
- **ui:** split the select into separate files ([`c35649b`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/c35649bd537ace06eb7bea9236e82112526ef6201f950989c732110aa42c3c4f))
- **ui:** move the classes of the separator to a constant file ([`5257888`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/5257888cb4dfe12c55c3989d577ce50643fe541668547829d1fd60e59377a58f))
- **ui:** split the sheet into separate files ([`c45c4d1`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/c45c4d188ecf7ca9123fcfcbe2863e79ae77484bb49237945091b3023bf8a771))
- **ui:** split the sidebar into separate files ([`1815d16`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/1815d16f07b3ed76ece2114cf9033be8dadc887bce09f45b177634c297eae63f))
- **ui:** move the template of the toaster to its own file ([`06d79d7`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/06d79d7f3ae003866d90086a1b7b168a37b9267fd9a56b7850876970b4656f0a))
- **ui:** move the template of the spinner to its own file ([`c631e2f`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/c631e2f57281e0386a20464c65620ae1b10113ca719fcdadac8ea77ae2fc06d2))
- **ui:** give every directive of the table its own file ([`b704cb4`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/b704cb4da83ec75d1e90f34c47ae0ec90bce4f26ea2e085a31e1c4c72bdd1afe))
- **ui:** move the constants out of the tooltip ([`80c2cda`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/80c2cda281b7bbde390620b68167cfe53f77fcda6c89a5ba231e3039b9aa0ac9))
- **syllabi:** move the template of my files into its own file ([`7e9a357`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/7e9a357baafd8ad1b49f95acbc7f68c410af74445ac9daa4a01d27877f09d783))
- **syllabi:** split the comment form into its own folder ([`8956f3d`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/8956f3d8e78fc08dbd3cdda8242d512279f32cabb34d0858fb520198e9d2ef29))
- **syllabi:** move the template of the comments into its own file ([`20e0625`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/20e06252f9c1545e3c3eab42092cb7ac6cc1e0a8fe15ffa312d59a510729e31f))
- **syllabi:** move the units of the file size into their own file ([`25b9aa5`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/25b9aa593aa84b915160212bfede4b69c23e24778b661f2ee8d2340f749ba3e8))
- **syllabi:** split the status menu into its own folder ([`d430420`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/d4304207936417149864efd07fb47801c3c6df74ec1926ad43a833d8829673d5))
- **syllabi:** move the template of the edit page into its own file ([`f999cc6`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/f999cc682943e78e6fd1e7b9b4024bd346031d2334056ee981faa6b9d8d96ca4))
- **syllabi:** move the template of the new page into its own file ([`9dc49c1`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/9dc49c11ed6aa12ff81539aee2da3f17c4545ee1bf581f2034b12679cf817e93))
- **syllabi:** split the past versions into their own files ([`e183b9d`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/e183b9d03dfdf04a1ef79176046c4946b6754776869339b2ce4bbeabd251d34d))
- **syllabi:** split the table of syllabi into its own folder ([`ac03099`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/ac0309958d17becdce96a83a060416821956bec2e1c93366b80dde63b54efbe7))
- **syllabi:** move the template of the list into its own file ([`ccca6a0`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/ccca6a018eeecdd8ff01aa388fc7b2ed6404c1a6253b920aff9964a00616ee6c))
- **faculty:** move the template of the detail page to its own file ([`0c87e6d`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/0c87e6d0ca9a8aaeb135c48efd86dbdbd239b087406a18763d355e7b853c3c5c))
- **faculty:** move the template of the edit page to its own file ([`1621240`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/1621240cd93cea3084d170cea37d4144284764115824bfb10ff622229448da44))
- **faculty:** split the form into its own folder ([`15dda60`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/15dda60a3a19414fd5b93b4e371e7f66d1a192c7cc4ec6e9cccfcb8f1f8911cd))
- **faculty:** split the template and constants out of the list page ([`649a486`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/649a4865ab7054533d916a9f8df923c66e90aa2eab67920c9e1045f0f1ab472a))
- **school-years:** share the status labels as a constant ([`8a5b6af`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/8a5b6affa53f8117ac1fec3739388e12d8e9c033cf3de5dc22310e8e883acbea))
- **school-years:** move the template of the edit page to its own file ([`6596493`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/6596493189e37634b65c939e61264c3ee562387159340eaf21874e33eceddfcd))
- **school-years:** split the template and the date format out of the list ([`e3072b5`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/e3072b52f3cb1547a7b58fdbba2c8860bfc8becdcbc2c48ef9c9c6c9a12685c9))
- **school-years:** move the template of the new page to its own file ([`36ef5f4`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/36ef5f483d10639d1e00410a979c4fce905e70007a9760d75d6a9386020572c7))
- **subjects:** move the template of the detail page to its own file ([`a0cb2bd`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/a0cb2bde60f52a8448cfabfa37576f31279abb1be0134c8a5c4d9216a766fa84))
- **subjects:** move the template of the edit page to its own file ([`fa194a2`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/fa194a2bbd0e725caa40c10f7a238b305959a5e0669f086aca5f17593607937a))
- **subjects:** move the template of the list page to its own file ([`c721f63`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/c721f63cc198d3821955bb5b228f82c37e9395d683bd60a1b4fb07ef75746f5b))
- **subjects:** move the template of the new page to its own file ([`639aae4`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/639aae4b4e93ea902c3ef1a4d27451af4ef02d2882ff7682f86ae12f385909d1))
- **account:** move the template of the account page to its own file ([`6453a19`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/6453a19af535d20e08b792689ac28b4455f2a1e79a6b98af9783f146a7eedc4f))
- **account:** move the template of the delete form to its own file ([`a18f39f`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/a18f39f594f537156516740a31cb28f22f2c2a2ea9c11476ba218cc6dbcc5a0e))
- **account:** split the email form into its own files ([`e29fd92`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/e29fd92b4cb64b8afcbe0c6f8db242102d6383f7cc3c4d4b03755a10c3724e49))
- **account:** split the password form into its own files ([`11915e5`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/11915e5527f2c935e716c0aa3d6cfe5b83467d5bf58f998c243ba82b93cf719d))
- **account:** move the template of the profile form to its own file ([`3d8bfa2`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/3d8bfa238728aeb04f22ab8a0b698514ecbecc602d1cafcf16938e5c68e0261f))
- **auth:** move the auth layout to its own folder and files ([`26d97ac`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/26d97ac3925fa75c694b98042da734323d66a330987c433a5f896e1f8cc75383))
- **auth:** move the template of the forgot password page to its own file ([`df83916`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/df83916d75db413aaffacc8ac8a9865550f117e34b7a390fb94d5f8da2b377a8))
- **auth:** move the template of the reset password page to its own file ([`9a7c943`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/9a7c9436392f35100c19e0bfc279a9047add79d8ed5801beb1fa21760e56906a))
- **dashboard:** split the bar chart into its own files ([`e4706c2`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/e4706c27f5e5d7daf0690fc19eb501cbc344dbf7c561f5499921445045ed7058))
- **dashboard:** split the chart card and share its row interface ([`55fb8ba`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/55fb8baf8df789d89954ec9836a8dfc326aab1b4321ac21d7bcad9909532fd18))
- **dashboard:** split the dashboard page into its own files ([`8682f24`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/8682f244a3391bf6543809d152d2922b2f444a765a1f9dc52edafa5329ab5a1e))
- **not-found:** move the template of the page to its own file ([`1a2f5ba`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/1a2f5ba5e64c03f3ecd7eadfa38a2252f83d2973820fb56ace9909dce63f5644))
- **avatar:** move the template into its own file ([`9f2bd87`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/9f2bd87b23d092328b0d4a79d74a7e82bf6ee35630e62ffb54966304267f68bb))
- **avatar:** move the constant of the initials into its own file ([`eb7b751`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/eb7b751190a907d13974c02d402a182c5f49a817d500562303416f257c79900d))
- **confirm-dialog:** split the dialog and share its options interface ([`b011a17`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/b011a17395254e50e0f1e6eee7641c2226c5382005f1f1d41d766f4cf900df31))
- **data-table:** move the constant and the interface out of the table ([`8c97223`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/8c972232dc0004759135bf01ae240f7eb2ff32112e227470a701b0c8e0624838))
- **data-table:** split the export button into its own folder ([`2210694`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/2210694b5054d5bd80aa16d6b5bd10dd134b22794a05da875a44c9d4f87cdaa5))
- **data-table:** split the filter into its own folder ([`9ff953e`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/9ff953e5fe2b6696ca86acd6d5860cfd994abc6cd674538b7e2fc8b4b504792f))
- **data-table:** split the pager into its own folder ([`00ebf41`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/00ebf417e36b8804cd3e1f8a79bd816e350229999a2445c8b1b5d842ce1c8ab1))
- **data-table:** split the search box into its own folder ([`4362381`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/43623814ddff5f042ac4b4ce0af9b0fde5817a08af1f26d2b94ce840c497f7d9))
- **data-table:** move the constants of the CSV file into their own file ([`fddb3b0`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/fddb3b0d4d6d3faecc27523792504c7a3ba6bb44edc904eafef06cf2436b0a63))
- **data-table:** share the largest page size as a constant ([`3b98b4d`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/3b98b4d97a0a1b3f19af4101c37f490156bed2da8db90a9f3644889a1fdff4d4))
- **load-state:** move the template into its own file ([`890d2a0`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/890d2a000f4592d95992d678c885f68496d744e898d112d4011c7ec560be6115))
- **page-header:** move the template into its own file ([`7dada1e`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/7dada1ea2924e713002a72deebd54e1ebef01fb207a8c0dc0fcec2970eb67f87))
- **password-field:** move the template into its own file ([`1130f3b`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/1130f3b6bf0df0bb8229a95ef38997d83e0965523a1ccd96d1fa18319512c44b))
- **theme:** split the theme menu into its own files ([`472a632`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/472a6325d52908e94c1d188c98b015aa385cbb492365e19b434a81c36c5cd3c1))
- **status-chip:** move the template into its own file ([`9b02769`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/9b027690cca66ca4a89fa26ecdae8e67f7ce61aaa17a6e5ad0ac179d224b59ff))
- **shared:** move the date formats into their own file ([`46ade78`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/46ade78ce3e508186ccd95f3045f9525c70f33e2d891d332d044158629edde56))
- **layout:** split the breadcrumb into its own files ([`7dc047a`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/7dc047a5e1ebbfb1e074cb9ce0fc8730522c4d73171d467bd66ed2cd1df59744))
- **layout:** split the header into its own files ([`7b23e99`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/7b23e99d3aaa748b96210758a80348e89247f425d4a75ff527abf9262f96058f))
- **layout:** split the loading bar into its own files ([`aa8f3d7`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/aa8f3d72e6add148488ff085b6ecf1d59674424d6666fb05a7343679a869aabe))
- **layout:** split the notifications menu into its own files ([`393890f`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/393890f7f00b55739f0945001e851997ec10036954f05d585c5dbb28875b8a10))
- **layout:** split the user menu into its own files ([`f4a52ab`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/f4a52aba9351ee92cf90438b201ffafd0b5421b90508dbcd2c027776d5a13072))
- **layout:** split the sidebar into its own files ([`e09e110`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/e09e110f155acb4bc7d27b8ffd2aa7543430b0e07dde8ae704288711a8a39efb))
- **layout:** split the shell into its own files ([`9059f0f`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/9059f0ff6745ea435ca058b139efb622ff7372516e3956b7d0abbde6a666ca61))
- **layout:** move the sidebar links and their types out of the helpers ([`8cb5755`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/8cb575549eeb74a7bcdb2e4697e866487340fc23445abce4e0006b474ee625b9))
- **notify:** share the message interface ([`e9ddb30`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/e9ddb306b235cd485e3748eeeaaa2c16444f7c8cc66536e3914d9b798880c588))
- **notify:** split the messages component into its own files ([`3fe7fcf`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/3fe7fcfc214b6c747c7ca02a9767f3857f2fed30e1e4bafabecaf3ea723c8b7f))
- **core:** move the API error messages out of the helper ([`414bb8a`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/414bb8a0295473de7da7b240567c21c86fdf457c53d158a91b45aec5b5b45a4a))
- **app:** move the app name out of the title strategy ([`dc33cc7`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/dc33cc754c1fa9451c2119ff9f9c5e9812cd9348914c505335a21071f0d6ad12))
- **app:** rename App to AppComponent ([`8434a0d`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/8434a0dac941f9f6cfc9486566a16ff70b3920ee752e93771089fff8ba7b9366))
- **notify:** rename Messages to MessagesComponent ([`d4eaf15`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/d4eaf154892558b34b9175ab583baf7944233026346839c88a98e06f10d7e26c))
- **account:** use Angular's older names for the components ([`e53d1b4`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/e53d1b47c9bd580628e13dd5911e4bd5b84a54350df63a6122242514034cd2ea))
- **auth:** use Angular's older names for the components ([`b58a1a8`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/b58a1a8e334ac33eafd4602a842efbf3cfe88bc1464c89cb0e1ff6f1de34fa7e))
- **dashboard:** use Angular's older names for the components ([`7f63800`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/7f63800c4d3bda2ef79ced7cbf155d3c997107cbe703c50a1fb77a03a1b9b80d))
- **faculty:** use Angular's older names for the components ([`af8ad87`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/af8ad8770c865a51410e1756a09a4bbbd068af2df407e8fab0baab7cce49608a))
- **not-found:** rename NotFound to NotFoundComponent ([`26cbdd0`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/26cbdd0ea168fade841a7968467b59374b65e417e3e69b95abe160008b3665a6))
- **school-years:** use Angular's older names for the components ([`b53b708`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/b53b708170e1a04f3b04b6bed83e12f3028c76876681183f496dff4b01f91b28))
- **subjects:** use Angular's older names for the components ([`bee9197`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/bee9197ad7484a924edfd2489f07c2e3747a4acd44dd4b0987a59f07a577dfcb))
- **syllabi:** use Angular's older names for the components ([`3a65bd1`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/3a65bd1d1c4c626b5945dd1d25fadbda01cf747355243a6adb9213450fb26061))
- **layout:** use Angular's older names for the layout ([`29ca493`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/29ca49369a8e72adbdcfb8cfe070553b5d9f41e80ed94f088244cc234982332f))
- **shared:** use Angular's older names for the shared parts ([`68dd25f`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/68dd25ff434b234ece0dad0e2463f2e4d379c2db2adff381ce509428fc8b7add))
- put the type in the names that ng generate makes ([`38ef4c5`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/38ef4c5cc64f9685ddc9b9b8c2f50639d8f8e99dffb214c7fc5d552e27d801e8))
- describe the files and names of components ([`13814ee`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/13814ee69562df6d62f758767143b0fff4d0d8fb2d70dd0af06a2acc7d07cfe4))

## [0.4.0](https://github.com/markchesterdanday10/syllabus-admin-ui/compare/v0.3.1...v0.4.0) - 2027-01-01

**Merged [#17](https://github.com/markchesterdanday10/syllabus-admin-ui/pull/17):** feat: follow spartan's sidebar with a sticky header\
Branch `feat/sidebar-sticky-header` · Commit [`83ebefc`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/83ebefc8363c247da9fe72b4290e0efcba0e036f43507b8774f2409fdf78431b) · Author [@markchesterdanday10](https://github.com/markchesterdanday10)

### Added

- **layout:** follow spartan's sidebar with a sticky header ([`170f527`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/170f5272d50d46ecfbacbfd4be3526e738fff9fa65ce77265bda37cfe334afab))
- **layout:** go back with the breadcrumb instead of a link on the page ([`d4fa34e`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/d4fa34e73f043cccd8a8ac81d70b65e5a1390eb783c7e01b333bd9e27a934d25))
- **layout:** add a search box to the header ([`1db5c16`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/1db5c162051d998a8dbc4950b268afd3b288252922e908494d4d65ff19a05d13))
- **theme:** use Geist, the font of spartan's own site ([`06aba7a`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/06aba7a14974f85e86caec3ab8be244f348106ef3c25038b00c03f60abc4ebe6))
- **layout:** match the text size of spartan's block ([`83ebefc`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/83ebefc8363c247da9fe72b4290e0efcba0e036f43507b8774f2409fdf78431b))

## [0.3.1](https://github.com/markchesterdanday10/syllabus-admin-ui/compare/v0.3.0...v0.3.1) - 2026-12-30

**Merged [#16](https://github.com/markchesterdanday10/syllabus-admin-ui/pull/16):** ci: only run the tests and the build\
Branch `ci/test-and-build-only` · Commit [`c3b6c69`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/c3b6c69d1b023ef1752ebe474cf5b9fd809ae0a116ed164e1628c7d3cb649c39) · Author [@markchesterdanday10](https://github.com/markchesterdanday10)

### Changed

- check the formatting, lint and types before every push ([`1edbc4d`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/1edbc4df7adae845475fea4415e3650c61d3c7139fbb25fe212732eb363f45c8))
- only run the tests and the build ([`c3b6c69`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/c3b6c69d1b023ef1752ebe474cf5b9fd809ae0a116ed164e1628c7d3cb649c39))

## [0.3.0](https://github.com/markchesterdanday10/syllabus-admin-ui/compare/v0.2.3...v0.3.0) - 2026-12-30

**Merged [#15](https://github.com/markchesterdanday10/syllabus-admin-ui/pull/15):** feat: finish the move to spartan/ui [PART 2]\
Branch `feat/spartan-ui-part-2` · Commit [`35ebc54`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/35ebc546bd6caadfc7730276f4b0b8234cc67116a5a5567d35c4ae70538f87f9) · Author [@markchesterdanday10](https://github.com/markchesterdanday10)

### Added

- **select:** say and show when a choice is required ([`5e18c1b`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/5e18c1b37b5b4d4a64e37b3e99a8fa79b2d673c4201d4238b53f4d1902b6cc63))
- **forms:** add a select with its label and error ([`f9fae4f`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/f9fae4fe7bda621bccfe2e993f45a1743156b68a504641c7838d96b8d190e5a8))
- **detail-list:** add a shared style for the facts on a detail page ([`0b9db67`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/0b9db674bd3275a7f4f64c7335fca0687d220976fba074b58759816eb7c23d1f))
- **dashboard:** draw the charts in spartan's colors ([`030a4e1`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/030a4e171896aa48b97188386eef088dfeebcb4c814c3b2ed67c9cb9ca85cad5))
- **dashboard:** move the chart cards to spartan's card and table ([`4a6db4b`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/4a6db4b4d1e653b8daafb9574c26b9c54bc1c2e44cca23bdae7cef77d23d29b7))
- **dashboard:** move the page and its recent syllabi to spartan ([`9c9cb64`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/9c9cb643c727815a505acf72bd9b55bf7f1cc483ac05727628485fff02664669))
- **subjects:** move the subject form to spartan ([`f0b040a`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/f0b040ad73875ae88d3c6eed7d46ab233339e8d0d2dd2846a497f39de36c24ee))
- **subjects:** move the subject page to spartan ([`53b1240`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/53b12409df01230d9f2d3e0aa33aee86b128fba9fc71af02023d568ece3ece17))
- **faculty:** move the edit page to spartan ([`fa0dc90`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/fa0dc9020716006af22f7c3a24d79796128fc23a64c39fd2eb96961794271f59))
- **faculty:** move the page of a person to spartan ([`0f18541`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/0f1854122a8fd9376d50224ad547d411ec8823ac9867958ce4e468f1d34d1c85))
- **school-years:** move the school year form to spartan ([`3bb7ad8`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/3bb7ad883284e171213ce965fa4ee6946c2f0b4a91a17dda8f92a61a7de92ee8))
- **select:** match the text size of inputs on phones ([`c5617fe`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/c5617fe55043b42e6bdd244e110e24c00e8a8b6a0e304eb71e062e2f899a7052))
- **syllabi:** move the syllabus form to spartan ([`e327652`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/e327652db69034dd60ef3b5b6a27a7b5254cb3bd35b9f4771715679b91b61fef))
- **syllabi:** move the comment form to spartan ([`fbafa88`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/fbafa88b20baadc4df5db56676355ab514069bdef5b1100dc71a421a6af97e68))
- **syllabi:** style the comments with Tailwind ([`56c29fd`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/56c29fd020d7a4db030a2773c39350be441a0ac47cab1020ed4b27e882ca5094))
- **syllabi:** style the past versions with Tailwind ([`36403d4`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/36403d491ef190824be81c1b9e6cb43f3d89ecbb9cbceb89dc42938089d7b0ac))
- **syllabi:** style the syllabus page with Tailwind ([`308e422`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/308e422dfd8c2eabcf5e5e665c68075ed693e7220c32f4a582cc77e55129c372))
- **theme:** outline the past version that has the keyboard focus ([`25417d6`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/25417d6e05c0eedbf5fd2a75fa3de5059b4db1e99f3361711e1461569ca03735))
- **auth:** move the signup page to spartan ([`cb36d61`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/cb36d61419ae3ce7c9f4c96e619c97f7c445ab50c6d0fc62d58ce4b14d7e9e4c))
- **auth:** move the forgot password page to spartan ([`2526d73`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/2526d73248fffebada5d1c0b0270f829155c682ec1afbc37ab8ed63ba0e28a20))
- **auth:** move the reset password page to spartan ([`78aa92e`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/78aa92e29415ae43220ff9e4abd9523e30b4171cb38507cfbe915d0a2c891b37))
- **account:** move the top of the account page to spartan ([`bf901dd`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/bf901dda47e8b572a5977caff89a2e1f040b531cd0dc77786606734c19535027))
- **account:** move the profile form to spartan ([`5154b31`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/5154b3123e393f73468ff910fc070f148c437c41c16fb27d3d75b8504cc711dd))
- **account:** move the email form to spartan ([`40ce294`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/40ce294b20b6275c47aadf742f781b42996d1f6d1e00d318710e5e82c087e533))
- **account:** move the password form to spartan ([`57e8d24`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/57e8d246343e1c45d003472447547467cde349f06d1572add5298d25bbc57fa9))
- **account:** move deleting the account to spartan ([`e592423`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/e592423ae1a866b26bcd6f3e11f321ccca4e82aa1df60f444fc11fd994946d18))

### Changed

- remove the icon font of Material ([`dd6600f`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/dd6600f8ab0314f8e4cd4ad2c987022cd22f3cc40662007591945a9d4f52def6))
- **theme:** keep the status colors with the other colors ([`d03806e`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/d03806edc25842bac898707ba9d23606177036a3adc9288bd6383bc563c49ac2))
- **faculty:** style the email column of the list with Tailwind ([`60dd89a`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/60dd89a305ed9f47d541abc6a40a912d25aa906fe03ea1c4e87f01e01d4e503a))
- **account:** check that every label belongs to its own field ([`9766e23`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/9766e234cb74d3532728ae05887d5dd294d3d8a34c906e2620d028e0eea9f05f))
- remove Angular Material ([`63426e0`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/63426e0c9ff9733aedf37431a55a33252a04105bdb6511f3d95b66ca0061a359))
- move the fonts to plain CSS and drop Sass ([`8966674`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/8966674928cb66213b67e1a195682cdec23382faef3d408379a46e039691a8a7))
- **auth:** drop the wrapper around the title of a broken link ([`a25a33b`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/a25a33bcbddf2cf1565e41b74aef78002c2b082d73bbadc4d7f8be85dd242bdb))
- record that spartan has replaced Material ([`35ebc54`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/35ebc546bd6caadfc7730276f4b0b8234cc67116a5a5567d35c4ae70538f87f9))

### Fixed

- **select:** ignore a mouse that rests where the list opens ([`feafc1d`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/feafc1d0d250721b01093fa85fae9332a0de6f8516f134f764c97b9971e4ab08))
- **button:** keep the text readable while the mouse is over a button ([`d77fe23`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/d77fe23d047bd6616c1566a6062e1bd5ec3c2c518510eaf1d9c79e6d43017ea7))
- **select:** keep long options inside the list and the button ([`c5b9616`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/c5b9616c1aebab795fa8139cb7454fd529b2e7fa3748a2307007dedd476a4148))

## [0.2.3](https://github.com/markchesterdanday10/syllabus-admin-ui/compare/v0.2.2...v0.2.3) - 2026-12-30

**Merged [#14](https://github.com/markchesterdanday10/syllabus-admin-ui/pull/14):** fix(deps): fix all known vulnerabilities in packages\
Branch `fix/dependabot-alerts` · Commit [`ed6ff74`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/ed6ff74cd255e0a2fed761d017f2193309b629c729a010564580e041b033e58c) · Author [@markchesterdanday10](https://github.com/markchesterdanday10)

### Fixed

- **deps:** update zod to fix a memory exhaustion bug ([`1562f4e`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/1562f4e8de928fa98fcb27030b8efaba5212365150c338cc4296703b313f03ae))
- **deps:** update domutils to fix slow handling of nested documents ([`c4e46b2`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/c4e46b2caa97f82a17968cd1bd897b83515303f79962df56389cc9bdbfe1440c))
- **deps:** update css-what to fix unsafe selector output ([`84c8fb4`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/84c8fb41d5cf06bcaf9fcb23ddbe4bc85a3e03916506ce42dc77ad84394fb3af))
- **deps:** update the minimatch of ts-morph to fix a denial of service ([`8b524e8`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/8b524e89f873b449c92d387181c877ffbdc90d3190112cabccdd4dee5ba82759))
- **deps:** update the minimatch of nx to fix a denial of service ([`624865d`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/624865dfbdd0d5bc6e385478321845ee64e47c95387e90adacb15579ce17732e))
- **deps:** update semver to fix slow parsing of ranges ([`ed6ff74`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/ed6ff74cd255e0a2fed761d017f2193309b629c729a010564580e041b033e58c))

## [0.2.2](https://github.com/markchesterdanday10/syllabus-admin-ui/compare/v0.2.1...v0.2.2) - 2026-12-30

**Merged [#13](https://github.com/markchesterdanday10/syllabus-admin-ui/pull/13):** ci: record every merge into master in the changelog\
Branch `ci/changelog` · Commit [`9f07383`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/9f07383f8189017aa7e90a1fe4592ff61bddd63eb8c941fb54d9bde7f593a36b) · Author [@markchesterdanday10](https://github.com/markchesterdanday10)

### Changed

- add a script that describes a version for the changelog ([`b38c900`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/b38c9003176919eedad38a6ad1a1e29eeb5fe9b638744d09ee0837f54ef2ff16))
- add a changelog of the versions so far ([`054ec30`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/054ec30dcc10777c48fe52302cb35226638bcce562cf99488e9757eeb3b9170e))
- record every merge into master in the changelog ([`9f07383`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/9f07383f8189017aa7e90a1fe4592ff61bddd63eb8c941fb54d9bde7f593a36b))

## [0.2.1](https://github.com/markchesterdanday10/syllabus-admin-ui/compare/v0.2.0...v0.2.1) - 2026-12-30

**Merged [#12](https://github.com/markchesterdanday10/syllabus-admin-ui/pull/12):** conf(spartan-ui): Added spartan config, CLAUDE and mcp server\
Branch `feat/spartan-config` · Commit [`8c4440e`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/8c4440e98aa1d04d7853724d090a052ed3a3ef2cb03236dc3d5a70df91146e8e) · Author [@markchesterdanday10](https://github.com/markchesterdanday10)

### Changed

- **spartan-ui:** Added spartan config, CLAUDE and mcp server ([`8c4440e`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/8c4440e98aa1d04d7853724d090a052ed3a3ef2cb03236dc3d5a70df91146e8e))

## [0.2.0](https://github.com/markchesterdanday10/syllabus-admin-ui/compare/v0.1.0...v0.2.0) - 2026-12-30

**Merged [#11](https://github.com/markchesterdanday10/syllabus-admin-ui/pull/11):** feat: replace Angular Material with spartan/ui [PART 1]\
Branch `feat/spartan-ui` · Commit [`445d900`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/445d900be70b52fa10c9f428f470efd980dfbae8acb8a6cd937e585cb4c8d59c) · Author [@markchesterdanday10](https://github.com/markchesterdanday10)

### Added

- **theme:** set the dark class that spartan reads ([`3776620`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/37766207ac1c6a889e22fa94f8850fdc7c5d0db889c468bb953d2f259a6cdd02))
- **button:** dim busy buttons without dropping the focus ([`47f55c8`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/47f55c8e188713251637346b38ac7c3e6ad9a10a248f3e9cb42f2f948b49fb43))
- **theme:** give text links the primary color ([`a47a8cf`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/a47a8cfea92603c3dfa16048b198deb09b4464a3b3c6409a753fc18f1d947c05))
- **theme:** show the keyboard focus with a solid outline ([`565cfd0`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/565cfd0ad7c35f2889a2e924902e947f66207cfbe37dca4997e1201388eec80e))
- **theme:** add a class for loaders that appear late ([`9147149`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/914714956ceecf4f01ff62f8482e6d1a1f483416248517609e3e2b42945b1125))
- **forms:** move the submit button and form actions to spartan ([`d7ae23a`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/d7ae23ae635270869a95c568b4c964e2a85f0bea12ee48b662a742b0d19d3667))
- **theme:** show the focus of a field, also when it has an error ([`509fa0f`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/509fa0fc0fc86f72c4fc2032f521453629bd2dacebb127080613eea20946f462))
- **theme:** mark the label of a required field with a star ([`97be543`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/97be5433eb64390ebe777329e37ba098dd83af4069ec5dbbb59bae33d0b35730))
- **forms:** move the password field to spartan ([`b49eb95`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/b49eb9571daf22fde0d025beb1058d0b0ed223c9b522b1d65abb8093e847a9d4))
- **auth:** move the frame of the login pages to spartan ([`89230cb`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/89230cbb2cc18eb9829b6ab31d0fb2ab32831e8dd0002ebe856a270b1ebe9028))
- **auth:** move the login page to spartan ([`f79ea90`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/f79ea90b838bc440d72f64334d57f8ecc996771d410f7dc028e962513d1cff20))
- **theme:** skip fades for people who asked for less motion ([`181110e`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/181110e480dae0a4caa430391e5d034ab7d998e01b846fdef1340541e8fdcb72))
- **avatar:** restyle the avatar with spartan's colors and icons ([`395b004`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/395b0044356c12201e43c947a709f48313188d5ad7eec842dfe6f8eb6411fdad))
- **status-chip:** restyle the status in the shape of spartan's badge ([`b457413`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/b45741349aaeb1202587031d4884f96d0fc1601a797ee5acbdbfd288d146757b))
- **page-header:** move the page header to spartan ([`2882ddd`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/2882ddd95235bce25e1801ea34096d07e3336dd0e6f3840eb1513dd491d7dd87))
- **load-state:** move the loader and the retry button to spartan ([`a46c098`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/a46c09813585635b3e3a65788c2142165f7bf5d94113698c2db68c9104a88566))
- **not-found:** move the page to spartan and center it ([`e5cc0d4`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/e5cc0d426384774f7397dced6b7de54519217fec32df75d99d655e2a18bd7476))
- **pages:** move the buttons of the pages to spartan ([`2b28af5`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/2b28af5be4d5e7cc181822542cd5e901908b595ff4af348c73ae5c4299957ada))
- **auth:** move the link button of an expired reset link to spartan ([`cd39d9e`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/cd39d9e3a2ab5c2e9cb2079de2a9e5b7e3e41d51ecd396dc4236f4845203ef5e))
- **theme:** skip animations too for people who asked for less motion ([`6c58581`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/6c5858184e75de18f31333e1c2843f09a3182e086fae18529973e5724d51ea6d))
- **dropdown-menu:** line up with the other end of the button when there is no room ([`0cddd9b`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/0cddd9b6a36c95dc3b7c2b532394de831c2c3ebca272cec2d771c4fd6a2cc353))
- **dropdown-menu:** follow links with the space bar ([`1f72383`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/1f723839034b89e2a9107eeae3584d4fc0f51368b601c2ceff5d78884a3044f4))
- **theme:** move the theme menu to spartan ([`d075798`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/d07579853d511ae91e71c4e90000afed9e1be38f1d597f066a276a88db51d98c))
- **layout:** move the account menu to spartan ([`ae9c369`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/ae9c369351a2641dc5e96c131b617f5abc12af5706231660087b83bc4896cc00))
- **layout:** move the notifications to spartan ([`cfece89`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/cfece89d7b483ac50923f85288910ac0aeddba2167f12aa2a7fa7c72a5b12092))
- **syllabi:** move the status menu to spartan ([`1c59d68`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/1c59d68d5f8dd2a5c3cccb52a4e4fb35587b967d8316ab8b70c4f2db7a3f9f22))
- **layout:** move the loading bar to spartan ([`3f08cd9`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/3f08cd99cce8af28e73853054bb7d199050583885c5b3cf6d57647c5a07e4d43))
- **theme:** give the page spartan's background and text colors ([`bae23c5`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/bae23c58174ce3b2e7179032b29ad4e4b82b8c0819b374b683da0c002993232a))
- **layout:** move the sidebar, header and shell to spartan ([`650efa6`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/650efa669513a47fd579096c3c1ca31515e1e4986c89a1e206c48713db6e66f8))
- **notify:** show messages with spartan's toaster ([`8aa7fbb`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/8aa7fbb85876f37de9a1ab44aa07c1aa4b47583ad41e27bfddadde34fe5f84d6))
- **confirm-dialog:** move the confirm dialog to spartan ([`bb71d63`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/bb71d630bc370f797b5c2076f0acab659c811041edb8c826756999bbf8c89e70))
- **select:** focus the button of a wrong select ([`4ce70f4`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/4ce70f40ad6c01a8df86f9c0d93141199ef2435ea6ef938cc4ec4816d0d0b2b4))
- **select:** outline the option that the keyboard is on ([`dd0be76`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/dd0be766198596625476051143f6bcb8b28a93047d43a46aefc5a1153b5a15e6))
- **select:** scroll the list instead of the box around it ([`d431670`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/d4316702fc14ae54629e91c2c1a10df7a6bd5ad14432f0c0f7431cf782968cf4))
- **data-table:** move the search box to spartan ([`7941a44`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/7941a4430d1fb31c12b28b4df0951d3c79bcec89eb63d1df286295577da46b01))
- **data-table:** move the export button to spartan ([`1cc5e96`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/1cc5e965b026d6fa727c59b3900a8b7b6f1f8fe1d9e666fe41456f7cfec59055))
- **data-table:** move the filters to spartan ([`798dffb`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/798dffb13e05b69efe2ac5c8fb39f8397a90bb9e93cc2e3861b9fac4af0a3c7e))
- **data-table:** sort with buttons of our own ([`dfdc6c3`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/dfdc6c3dbeff139f203b1cc8536036065781c6c03114dc488dba879c06bbf2f5))
- **data-table:** add a pager of our own ([`a7f2c9b`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/a7f2c9b17b390da1e8292f3ed58450f4cc2dbf02ff682b97152fa82521da6dbd))
- **data-table:** give the table the look of spartan ([`0985b65`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/0985b65695f22399f5f6ad0d53d0f6eb8b41b31b67d80d949af78c9c0866d9bf))
- **theme:** draw the edge of menus and dialogs in high contrast mode ([`7bb44cd`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/7bb44cd9b4d60d3fb49e0ebea03ada7e71a58163ccc89d3bf9bdc989ef53ea05))
- **data-table:** name the pager buttons in a tooltip ([`670002d`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/670002d3bd6fab8bf852c4d0d8c424d98c883060bce5c98c3848bc0585a96a95))

### Changed

- add Tailwind CSS ([`cc178e2`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/cc178e2d29fec244f233c5d0bc83b1179352bc249963f1f0241e996b29362ac1))
- add the spartan CLI ([`cc51038`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/cc5103889be6421066cb5b2772e70476f81cfad1ba05d33ab9cb77ab516469b4))
- add the spartan theme ([`2474fe0`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/2474fe09ff28aa6d89b2c8e19b74e7178b46e1a3486eb79427f0743facb2b73c))
- prepare libs/ui for the spartan components ([`181cc65`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/181cc65c8f2c88abdb3d21fb70a12f2ec53694f4be4adddf29e608767b51f67e))
- let the unit tests open a spartan select ([`8318d8f`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/8318d8f3a734484f98f2e0fad9f87d88eb1473cbee29eb7dc588f9d7cb20e7df))
- **ui:** add the spartan button ([`1e32281`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/1e32281b1398e6eb682f22a3c2defd4786e92b051f52254493faca9a1204e193))
- **ui:** add the spartan form fields ([`536da10`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/536da10320b197ad9453675641f9ff403adfc983d74907d43f3356b30e401617))
- **ui:** add the spartan input group ([`823ed2a`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/823ed2a6ea6f14cd9c40c2c1f64a7d92e92c2ceb6c913b58ebb8392418c2a5fb))
- **ui:** add the spartan select ([`6065a16`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/6065a16437af1ff12205dc4a3200b853df6e995566260729ceff41d736a65cc0))
- **ui:** add the spartan dropdown menu ([`854dad4`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/854dad4db5d31e38e96dd7ce99830886cb6d7c61b62da9468ec9ca5c68f6dd83))
- **ui:** add the spartan dialog ([`ad7c90e`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/ad7c90ec87c5fe7f43fa3820d56e790ec3832df701f01c5b9ac9631c63843213))
- **ui:** add the spartan sheet ([`9f79b6c`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/9f79b6c854a18c355bf0474256253945fe8a7d849f5f1ada6f699e735c06ddba))
- **ui:** add the spartan toaster ([`36a0758`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/36a0758d4edfbcaec339cfb528f57894cbb222cf3b69905d8e4d009a50d94ec5))
- **ui:** add the spartan card and table ([`05277d0`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/05277d0b86c47ce3a4b37397e7ea0119e8d5980055f9d0b8b47618368672d32f))
- **ui:** add the spartan progress bar, spinner and tooltip ([`a5c9f23`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/a5c9f2311e40689d09b938cfa20d3afedc42af789b4f2402cac502c5acd1f557))
- record the move to spartan/ui ([`1c24034`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/1c24034672d8c72ba25ab6a3d7fac4f2725bb0c7f70ad9ab821ef96d9078ed38))
- turn off Material's animations in one place ([`d571847`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/d57184725294acfb26a29255177eca09c0a0da0bbd3d317f770ca2f350ed7df7))
- **forms:** find fields by their label, without Material ([`8d3e1eb`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/8d3e1ebca636b3ec83b02ecf0d5dac7eb3d48811c2e7b18ad584ca8fa76967a6))
- find dialogs and buttons by role and name ([`4406796`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/4406796661101a316912c3d50762c0fd6f75492e30416930bec8794929bf2ebd))
- **e2e:** check that the theme follows the system and the saved choice ([`16f51eb`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/16f51eb440549540dc00b50eb0a4fe161344e7bf03901d82939d14b1cbfa81c0))
- **e2e:** find messages, errors and loaders without Material selectors ([`9325295`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/9325295d8c693d9c30e8e00e0e230752d114abad6f003d6fe2de2d5d2ba01fb0))
- note the risk of a light flash in dark mode ([`db37d44`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/db37d449deea4f101a0613eeb93284069ff7604e169a3e5d9081e0eba4103520))
- **account:** find fields and buttons by name, without Material ([`b491b28`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/b491b28ad13dd94df6b789343e582b97f636ec33a4403dfcd9ee460e96636053))
- **faculty:** find fields, filters and the dialog without Material ([`d01c356`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/d01c356ed950621d67a59012e7f03bc7eab22747d4cafc446415af8471475eb3))
- **school-years:** find the status, dialog and export without Material ([`5a4f41a`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/5a4f41a1fb71c5f70a10cf094457d347021f8cf2e3755e4eeede93c13c984c89))
- **subjects:** find the dialog and buttons by role and name ([`4297d2f`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/4297d2f04b5d7f7586555e198bfd7290a83faf7c9c8d859a5d37b3751f0896c3))
- **syllabi:** find fields, menus and dialogs without Material ([`6eb6450`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/6eb64507fef18489745a97cbe88719901b9a4254becd2a33fc3423085145ff08))
- **auth:** find the progress of the login button by its name ([`6b5a4f8`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/6b5a4f83a62b639364453782162bd3f884589687c6e834e6bc19bd561472f183))
- **dashboard:** find the recent syllabi without a styling class ([`9bdde65`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/9bdde653929dacfbb94b13e61ff5e89995b885f63d916f3eded81137c5a28483))
- **forms:** leave hidden inputs out of the fields ([`1427f0a`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/1427f0a010b6567d34c36c9041f59c4671c78d88897b6a4167712d566c77e1ba))
- **layout:** find the menus by role and name ([`ca28ce7`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/ca28ce75a5992d89b1732ba4b520ba0f3b8e9e0d4a48603799a2eddb663166bf))
- **layout:** check the shell without Material's harnesses ([`8ae4f4e`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/8ae4f4e7b0054098340dc8d308180bdeaf6ca3c87eedcd48b9ada7e73f6400b0))
- **avatar:** find the icon without its tag ([`807d003`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/807d003c1cfcefbdb4004d2b3e4ba25c76f5e94e8e6e7c8a30b6c97f5cc72be1))
- **confirm-dialog:** check the dialog by role and name ([`0660f2d`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/0660f2dd3964dab4d410d2698637efef2a40efbe3205302c762d72a12b244c1c))
- **data-table:** find the controls by role and name ([`2446b6e`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/2446b6ec70bb1b8526a4e6188e14a0f1155fdc36640458bb74326f8cf143197a))
- find spinners by their name ([`fa12a0c`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/fa12a0c3a3d91c083bd520c2692bf60ea0f60671f9a89502f22c7f735b9c5cba))
- **syllabi:** choose the status with the shared menu helper ([`7a69319`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/7a69319d8ca698f0a51c581ad2204b66d424edf943998928a499037c8d2ce17a))
- record that dark mode and the tests are ready for spartan ([`7c1bbd8`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/7c1bbd85cbdbbb8de351de0c63bf986dc019e3e949d4eab82c30bbddd8711823))
- stub the size observer that spartan's selects need ([`4371878`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/437187881721ac516109fae8f0b306c38c2ba1652b70a9a3b12c08e2a4231758))
- **auth:** color only plain text links ([`3bc23d0`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/3bc23d0d80687af48c85fe6e17fdaa0f2cc084317cbb99a41d568c863764da45))
- **e2e:** explain the rule for overlays without Material ([`e82c90d`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/e82c90d42e443d56598ca84ef25ea34adb1daea6d864e4ab2176213f0c5f5347))
- record what uses spartan now and its traps ([`cc78600`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/cc78600b9dea624a8a87751edbc9859e6d44349262f11c64fcb763f5eb4c664d))
- record that spartan arrives in parts ([`445d900`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/445d900be70b52fa10c9f428f470efd980dfbae8acb8a6cd937e585cb4c8d59c))

### Fixed

- **theme:** let color classes win over the color of an icon ([`f77687d`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/f77687d7a33e03fa261c9bfac82fe497aaa87cd821cd3aeee67ac1fc3de382df))

## [0.1.0](https://github.com/markchesterdanday10/syllabus-admin-ui/releases/tag/v0.1.0) - 2026-12-30

**Merged [#1](https://github.com/markchesterdanday10/syllabus-admin-ui/pull/1):** Add claude GitHub actions 1797135105783\
Branch `add-claude-github-actions-1797135105783` · Commit [`858c58a`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/858c58a97bc0362f0abeec086c74bcb09b86c2a7db18ff05415e9cb3d55b272b) · Author [@markchesterdanday10](https://github.com/markchesterdanday10)

**Merged [#2](https://github.com/markchesterdanday10/syllabus-admin-ui/pull/2):** feat: rebuild the admin panel frontend in Angular\
Branch `feat/frontend-foundation` · Commit [`0070dde`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/0070dde57a5b87b21520a9b4b11f70448c23bf49d018088a7d9fecf3a6bc974d) · Author [@markchesterdanday10](https://github.com/markchesterdanday10)

**Merged [#3](https://github.com/markchesterdanday10/syllabus-admin-ui/pull/3):** ci: run lint, test and build on pull requests to master\
Branch `ci/pull-request-checks` · Commit [`fcc6672`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/fcc6672d91bfcde299c2b8733eb127f7258240cbca4c95ce95763b6466b32a20) · Author [@markchesterdanday10](https://github.com/markchesterdanday10)

**Merged [#4](https://github.com/markchesterdanday10/syllabus-admin-ui/pull/4):** ci: fix checkout in the Claude workflows\
Branch `ci/pull-request-checks` · Commit [`140359e`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/140359ed5b3f2b2bb55ffae0229d6953d3aa7f83773befba881bd3e59b815812) · Author [@markchesterdanday10](https://github.com/markchesterdanday10)

**Merged [#5](https://github.com/markchesterdanday10/syllabus-admin-ui/pull/5):** feat: add the Faculty and Account pages\
Branch `feat/faculty-account` · Commit [`af6385e`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/af6385ee535286641e514801858a6dcd841bb5fa7dc85de735a01c490e187bf7) · Author [@markchesterdanday10](https://github.com/markchesterdanday10)

**Merged [#6](https://github.com/markchesterdanday10/syllabus-admin-ui/pull/6):** feat: add the dashboard and notifications\
Branch `feat/dashboard-notifications` · Commit [`7200437`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/7200437887d54f54bd17d9a430cf35feb81d30f70d2365511c9ee9b73874c1ac) · Author [@markchesterdanday10](https://github.com/markchesterdanday10)

**Merged [#7](https://github.com/markchesterdanday10/syllabus-admin-ui/pull/7):** test: add browser and accessibility tests\
Branch `test/browser-checks` · Commit [`a34c6b2`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/a34c6b2dd8a38df553bb2e5da11c2983ad362749893c8b4589faebf913cceddb) · Author [@markchesterdanday10](https://github.com/markchesterdanday10)

**Merged [#8](https://github.com/markchesterdanday10/syllabus-admin-ui/pull/8):** docs: record the backend decisions in the project memory\
Branch `docs/backend-decisions` · Commit [`d74c3d2`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/d74c3d2bc1599e561fd73409f401f758eac4fa1a1cae734bd0a80b72d75e0ca6) · Author [@markchesterdanday10](https://github.com/markchesterdanday10)

**Merged [#9](https://github.com/markchesterdanday10/syllabus-admin-ui/pull/9):** feat(auth): explain when there were too many attempts\
Branch `feat/too-many-attempts` · Commit [`14a1253`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/14a1253e7bdfb570b25fa607b16e104f353379c055624f865ab85b69475af6e0) · Author [@markchesterdanday10](https://github.com/markchesterdanday10)

**Merged [#10](https://github.com/markchesterdanday10/syllabus-admin-ui/pull/10):** ci: tag every merge into master with a version\
Branch `ci/release-tags` · Commit [`130d380`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/130d3809a0d11faa12c33ffb7df4fb4bc6cab63900f6f5bef49b08ba4916f64b) · Author [@markchesterdanday10](https://github.com/markchesterdanday10)

### Added

- **theme:** add Angular Material theme ([`95d4e1b`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/95d4e1be5a0f856e008b3713d56ba3f2daf7a3be9fce8f4274ea03c5c800daa4))
- **theme:** add light, dark and system preference ([`050e506`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/050e506ad1ac10d23e957a95c0ba7586ba26371abefa518d0e238acc977072ef))
- **app:** replace starter page with routed shell ([`285ee1e`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/285ee1eadc71ff8202ebf477d55294eb9b004d172103e64da477ff078a87285f))
- **models:** add typed API models ([`e25fb94`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/e25fb94a9e9f957769899d61818175ac44ac0b188b110036b9bc8f1ea66558cf))
- **mocks:** add mock API ([`2432546`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/243254625cad8decf9bb3cd5ae4ab144dabcfa2cad86c92e30bd66b02fe87700))
- **mocks:** start mock API in development ([`4430d48`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/4430d4853a55f66dbeea9e24fd75d2b4e169f7e7d0a70af7346fa09afc648e8b))
- **core:** add API error handling and notifications ([`3a978e4`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/3a978e475d86d711eb4b0908588df815a7dddef6ef615f7b4ec611eea6d5730a))
- **auth:** add session handling ([`d35a6d0`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/d35a6d004aa59c8a0691d2f37702cf4a655b00330f4250e2da4a85f3aee8df2c))
- **auth:** add route guards ([`93972f2`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/93972f205c21ddf06236a90833ec9a021983b8844800a8a12c3e5e225718cfad))
- **shared:** add theme menu ([`a08100e`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/a08100e1640e2d4c5fcb5c0e8e17d96db87621a6a1c13622b41a82e9f56197c8))
- **shared:** add form helpers and password field ([`15a4de4`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/15a4de4848e62749b4b8b0980c957cd396685177961de677e8efda91a51a67f8))
- **shared:** add confirm dialog ([`285fbaa`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/285fbaafdf0d74a3d705dd0d3c921e7fb3883b7b9da6329354e857b7bf53b230))
- **auth:** add login, signup and password reset pages ([`bb9f2f4`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/bb9f2f40e22b5c50b7e568b70e1151f2e9e31299cee6ef88de9b2b12da4f051c))
- **layout:** add app shell ([`c67e108`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/c67e10887c973544fbc359836a532adad59ec561757fe08be5a0bbf7b1669731))
- **app:** route pages through login and role checks ([`ea93ea0`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/ea93ea0a1ba233d4030f0f1618c4c1498bfd99acc521385d724d05f3c2db4c8c))
- **shared:** add page header ([`84df3f6`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/84df3f6bb9123b7d9d4ca1999137e55dd4b0cfec61441189d6a530f8aa43a746))
- **shared:** add load state ([`43de4a2`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/43de4a2df5634d69cbe0a5dccead2ad176816489267f33da6a1a92624c296897))
- **shared:** add form actions ([`7528452`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/752845254c1d9346a078b185615b074b6429062f753371bc67fb10b5a06e204d))
- **shared:** add status chip ([`9108e90`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/9108e90a684a5485871c6f91b198d0ae979fbcb6ff01fad82db8e5f0db059142))
- **shared:** add table model and URL state ([`54a28c4`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/54a28c40e9823d44ff1a0c0f5aae088635bf7ff4a301b779da1577e773ba659f))
- **shared:** add table search box ([`6583e8e`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/6583e8e2aa9b233c9f7084265bf3709948828872ceb3a9ee40b9b2e58693755e))
- **shared:** add CSV export ([`51fac77`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/51fac7763534b94547c47db6c7462f52913dbbcc7a27ceaac9020d9dc4e86e6f))
- **shared:** add data table ([`e0ab431`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/e0ab431a02f3f5aa6d61064afbcb87e71cfd64f5a90d45da1dfb24f22393e3f8))
- **subjects:** add subjects API service ([`66b0b0f`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/66b0b0f9eff63356b3f293827a243f0af16bc1a659bd2dafa7d63df43fe83152))
- **subjects:** add subject page ([`473f33f`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/473f33ffb20811018d922ac9461b1200d9a3eab765541768549ee895ce9f7dd9))
- **subjects:** add pages to add and edit a subject ([`9be8a4c`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/9be8a4c588b00d205524d142b4ebf4a5fc2c02e06e4b4411f776e83b27e38abc))
- **subjects:** add subject list ([`8538dc1`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/8538dc1815c92b890b0e64cf610753c2c38bc7c6671824d0a2361f69828ee2ab))
- **school-years:** add school years API service ([`86bf3e9`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/86bf3e991187ab0f7265725fd768eb8d2f8282d50bb07bc493f8c83bf1f0e70b))
- **school-years:** add pages to add, edit and delete a school year ([`ee270cc`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/ee270cc0164fe17dd0f1b88255da6b0cdc8508b8f96daa7f7691310aaf4c4b49))
- **school-years:** add school year list ([`1777c75`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/1777c75e8fa708b54bb3b3afb1d5d774ea8425bc59383c1c9c5a8ce45031bcb1))
- list every subject and school year for selects ([`01fa4e1`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/01fa4e11f0c5b6ae05e28ee241173672d8f8da9b656666b280498a32e7f34312))
- **shared:** add date formatting ([`33817a8`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/33817a801a1bddb69b8eff4a8713df6d5937549d3a25f2909facf70f77077768))
- **syllabi:** add syllabi API service ([`d5d29a3`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/d5d29a37d0f477f8ba10ee068cc47fb9dc391b2a8dfd19d844a38e098eaf711e))
- **syllabi:** add the rule for who may edit ([`f2d454f`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/f2d454f3b59a9079a2c1998ecdaab5ec85abe1fb20db43b97630c2a6c95e308c))
- **syllabi:** add routes for syllabi and my files ([`5fe6ab3`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/5fe6ab38a8987021cd9b405e34047701e4b7495d2f79ebc789874ed95f3a1de0))
- **syllabi:** add syllabus list ([`0a7fb4e`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/0a7fb4e858592d0336f56ae5ecd0bb0db5b7ad5574bec744695b065ead22da09))
- **syllabi:** add my files ([`93e7df2`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/93e7df2b0c089407554f33e96833b6b37649613b3696a6d2f2a91de1f1ebb51d))
- **subjects:** list the syllabi of a subject ([`9b4ba48`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/9b4ba489a3d844ef0726a38310f54520225e4479f8b2425c7a489058d0c5eea8))
- **syllabi:** add the page to add a syllabus ([`a2a7bfe`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/a2a7bfe1ef5c75bcfe8f70e697f3f14849700a582af3f05b8961413985b65b26))
- **syllabi:** add the page to edit a syllabus ([`c44236c`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/c44236cf1d8542644e3bab8ac8f14ca4e6b6e2c8b94e4fa302363718ec0c0646))
- **syllabi:** format file sizes ([`aecb385`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/aecb38574e21c5683ca4a35f55db0a95768201f1ecd0d78c75d524dd7ac49f56))
- **syllabi:** add syllabus page ([`c3c85a1`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/c3c85a1a211bd3c8f722aa25479d1c31f18841cb47045fcf103b901def3b30ca))
- **syllabi:** let reviewers set the status ([`f1e20a8`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/f1e20a86aedd2bd426bf66cc770759ed33c46c4c19a2bdbe02c3d7c1c7c3501d))
- **syllabi:** add syllabus comments ([`ee224f0`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/ee224f04d21fcdabac4c20fa3c4d39449b98f0f3dcb59a72f1d9ed64d1d053f9))
- **syllabi:** add past versions of a syllabus ([`bb583ec`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/bb583ec99bde6aa5cd52d05887ba5621922d16b1172f9fa90ebfc06b778ac672))
- **syllabi:** show comments and past versions on the syllabus page ([`0070dde`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/0070dde57a5b87b21520a9b4b11f70448c23bf49d018088a7d9fecf3a6bc974d))
- **api:** let only administrators move an area chair ([`e2827e3`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/e2827e36959601052c20534d796750a0b654feff53dccf3f58e385176e5656ee))
- **auth:** show changes to the signed-in user ([`d296d88`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/d296d88208c3671bec2e07e408b03a4c401d90226e6f2c39e488a4b0ab1222cb))
- **faculty:** add faculty API service ([`7645fce`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/7645fce9fae355850448f57eaee453b4bed4875f1cffa05a48b2969c0623974f))
- **account:** add account API service ([`e472cf7`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/e472cf702eaa0d2a1e08b3820be3ba70986daeaf33f6673fef9a25feb506e8df))
- **faculty:** add routes for faculty ([`d159af4`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/d159af4ae0e2909e94b06d380e38b4bcc3c629263e2eee9537314ae81103f45f))
- **faculty:** add faculty list ([`210bdfc`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/210bdfcb665eb47263642594c6c351b4631b873469e709205907a0f18d5458d6))
- **faculty:** add the page of one person ([`ba79ce6`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/ba79ce6c883b2c688873061a725ad020a057deba56745f7eb2c0f1db35f6144d))
- **syllabi:** link the author to their faculty page ([`c7cfaab`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/c7cfaab9c6a50c94e41943954214f595800f62eb8927b2db4d4d2ba80fdb6344))
- **faculty:** add the page to edit a faculty member ([`a834c47`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/a834c4793447046f68844f51899849be6f93bdb9a0725e49dc314ff2b18f7864))
- **faculty:** confirm before giving up the administrator role ([`573b636`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/573b6365cd6fbdb9ea681207e46eb2b6504a04f3f2a3590b49c557ff542a25d0))
- **account:** add account page with profile form ([`81c2a7d`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/81c2a7dd38ef7a255c6dff2a5a9a74fa5d172f03979a4492a95d4bcb7c353494))
- **account:** change email ([`6f760e3`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/6f760e351ee60ba26597df6294c6e6aab4df6dc92db1fed749f82dbeca348615))
- **account:** change password ([`23c7692`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/23c7692f07a393fae1754ccf0cb13b8fdc4e5c30d1af5018f3803dda39fb61fd))
- **account:** delete account ([`af6385e`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/af6385ee535286641e514801858a6dcd841bb5fa7dc85de735a01c490e187bf7))
- **dashboard:** add dashboard API service ([`eed39be`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/eed39bea81900fd838ea184380af3cd4fa9ec2cb8ebca9420df690be41ebd7da))
- **dashboard:** add bar chart ([`cc30042`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/cc3004250bafe1f61605f99f87677ecc400ad6fb53fb6b84c73fa4468f61beef))
- **dashboard:** show totals and recent syllabi ([`cd65f9f`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/cd65f9f9064f2f4f129a9fed4b3c3fc182c33b06542d2f066712a6b032ce441c))
- **notifications:** add notifications API service ([`80c179f`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/80c179fa59191a6c196e8d81886ca37e8b143242f7a6817ecb3f0caa5ca0dedd))
- **notifications:** add notifications menu with unread badge ([`c73543e`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/c73543e4be0ef484f1afbf87f78e9100f6a1c040abc738257641bd25dcb0b550))
- **auth:** explain when there were too many attempts ([`cba02d9`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/cba02d9966bb6205f498c9db8644b5b1b097a4945c240d63ac7f01256bdefb56))
- **auth:** refuse emails that are too long to be real ([`14a1253`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/14a1253e7bdfb570b25fa607b16e104f353379c055624f865ab85b69475af6e0))

### Changed

- Initial commit ([`cf82dad`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/cf82dad7d777ac3ceafb26d244fa5b52db7c0bc837253522f390aee995377941))
- Claude PR Assistant workflow ([`005df8f`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/005df8fe01f332bc9f02eb7d6665694d3daa03f786c3b9cc8f739b35f5522a37))
- Claude Code Review workflow ([`991f8bb`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/991f8bbb24482a47bce471831e1313c7ed7546865aa24d18500671044e324ae8))
- allow native dependency build scripts ([`fa184bb`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/fa184bbeb63b7ed2a5442af8981e4c58a53184dda02fd5ec1c31e8cb0171b933))
- add ESLint and code check scripts ([`c316b26`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/c316b26c9d83f614d8546c73d7027ed650ff9f3100eb9307453a6e6a88e752a8))
- add CICT branding ([`1141eb2`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/1141eb25895e2c72016caab46cbf1445be8ef754d2cf2a80a66188751b419496))
- **api:** add OpenAPI contract ([`d5223d9`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/d5223d98317ee086844a4af32606606f7c74b60bb19b3adcc84896e1eb0f8ad2))
- rewrite README for the project ([`d4489a7`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/d4489a7bc7f31a64295ed5c6d5be20a64efa0c2095ec55cfa4697320971ed0ff))
- normalize line endings to LF ([`598b7ab`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/598b7ab4c64e81a0ac9c1810cee872215f23ea5cd8c4cebfee70d8de4b73e720))
- shrink the logo ([`84e3efe`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/84e3efec8dcd449aed65b2b30a51a731d64d2084d6af6ad0f1b8cabaa6d48aa2))
- give slow machines more time ([`a46e705`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/a46e70510829781d5dd2fc02e488617cdcdf685fd3bc7de739cdfafe2a6bf49c))
- **shared:** move loading every page out of the CSV export ([`63f11d6`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/63f11d6e2aa5c8219fb2f939358198a0d95539a7dc85ebb9641b92b746185458))
- **app:** do not wait for the data of the page that opens ([`e5829ac`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/e5829ac9232d8d5c5772e415a052b07d2b4a0e0ff00a41e8af959c93ae504d86))
- paste long text into form fields ([`59a8ea5`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/59a8ea5ebe9b4fc0069f4e716ba4f7575b9923da3ce3039a55df1445072c1c85))
- run lint, test and build on pull requests to master ([`fcc6672`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/fcc6672d91bfcde299c2b8733eb127f7258240cbca4c95ce95763b6466b32a20))
- update checkout in the Claude workflows to support SHA-256 repos ([`140359e`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/140359ed5b3f2b2bb55ffae0229d6953d3aa7f83773befba881bd3e59b815812))
- **shared:** share the avatar ([`3156924`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/31569246e0f0e7b74e72ad13ad17c80573139a0d078bf30e678dc3935b56ef46))
- add project memory for AI assistants ([`7200437`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/7200437887d54f54bd17d9a430cf35feb81d30f70d2365511c9ee9b73874c1ac))
- **e2e:** add Playwright with login and signup tests ([`ef53fcf`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/ef53fcf4d6c3cbb1e2fb0ae1b070fe6f3d6c773e7ecaf3d5800115a43eccb3d2))
- **e2e:** cover the tasks of an administrator ([`e157173`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/e157173d9d03a0410eb0545e5a7488212cb9a5e4e90e5747ff4c7f95c22b0b04))
- **e2e:** cover the tasks of an area chair ([`4f05193`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/4f05193be0016bb8c056b6d748fc6ebb8744a79284402e1e12d8eb0ffae0a1e9))
- **e2e:** cover the tasks of faculty ([`305e83b`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/305e83b7227fdf28ba944c14ab332e3a19241920614381810c2e90e911620d85))
- **e2e:** scan the pages for accessibility problems ([`427b6ed`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/427b6edc484f71676ea1708714f7ff80a70dcbb72c854ede6005c5bd383d7e4b))
- run the browser tests on pull requests ([`51adca1`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/51adca1aa78ec56d40b9f6ccf79bbae557327ad02112a7930c466c5f4cb6058b))
- record the browser tests in the project memory ([`a34c6b2`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/a34c6b2dd8a38df553bb2e5da11c2983ad362749893c8b4589faebf913cceddb))
- record the backend decisions in the project memory ([`d74c3d2`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/d74c3d2bc1599e561fd73409f401f758eac4fa1a1cae734bd0a80b72d75e0ca6))
- tag every merge into master with a version ([`130d380`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/130d3809a0d11faa12c33ffb7df4fb4bc6cab63900f6f5bef49b08ba4916f64b))

### Fixed

- **shared:** wrap long words in the confirm dialog ([`42a75c3`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/42a75c3092fe4927010e3c4ddb904780285b20615e4b5bc6ffec4001ec453f4b))
- **shared:** offer no second try on a page the user may not see ([`86ea360`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/86ea3606920633d41a217fa23787a04b0550bd9913be1b22870a5024f909036c))
- **shared:** wrap long words in the data table ([`c542f85`](https://github.com/markchesterdanday10/syllabus-admin-ui/commit/c542f859f69d89a87625e655c69075332ff6dbce9ff1dfb13aa550e341bf7a8c))
