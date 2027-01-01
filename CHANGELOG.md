# Changelog

Every merge into `master`, newest first. The release workflow writes this file, and `RELEASE.md`
explains how. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/).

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
