# AUDIO & HAPTIC 2.0

> **2026-12-04 현재 상태 (이 위 내용보다 우선)**
> 효과음은 2026-12-02 이후 제작자 선택으로 대부분 교체되어 "전부 CC0"가 아님. 출처별 라이선스:
> - Pixabay 효과음: Pixabay Content License (상업 사용 가능, 표기 불필요, 단독 재배포 금지). 파일별 원본은 tests/fusion_audio.json, tests/category_audio_20261203.json
> - Mixkit 효과음(fu-infernalblade, fu-gravityshot, fu-ionflame, fu-phantombullet, fu-abysschain): Mixkit Sound Effects Free License (상업 사용 가능, 표기 불필요)
> - Freesound/OpenGameArt CC0: 표기 불필요
> - **CC-BY, 게임 안 표기 필요 (4개):**
>   - sfx-ice.wav: "Ice attack 2" by ViRiX, CC-BY 3.0 (OpenGameArt)
>   - sfx-halo.wav: "Healing Full" by ViRiX, CC-BY 3.0 (OpenGameArt)
>   - sfx-fireball.wav: "04_Fire_explosion_04_medium" by leohpaz, CC-BY 4.0 (OpenGameArt)
>   - fu-scananchor.wav: "IMPACT Chain" by temawas, CC-BY 4.0 (Freesound 256816)
> - sfx-bolt.wav(Little Robot Sound Factory, CC-BY 3.0)는 현재 게임에서 쓰지 않음(번개는 wpn-bolt로 교체)
> - 배경음악(아래 Music 표)은 그대로 CC0

All audio files shipped in `docs/test/audio/` are [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/). Verified on 2026-12-02. Each music submission lists CC0. For each Kenney effect below, the original filename was matched to the official download and its included CC0 `License.txt`. Credits are included here for traceability.

Music is streamed as mono MP3 at 32 kHz. Stage cues use distinct excerpts of shared score themes. Music and short mono PCM effects at 22.05 kHz were edited, faded, and softened in the upper frequencies with FFmpeg.

## Music

| Shipped file | Original | Author and source | License |
| --- | --- | --- | --- |
| `menu.mp3` | `pulse.ogg` | [SRG774](https://opengameart.org/content/dark-sci-fi-audio-pack) | CC0 1.0 |
| `chapter-1.mp3` | `title.ogg` | [SRG774](https://opengameart.org/content/dark-sci-fi-audio-pack) | CC0 1.0 |
| `chapter-2.mp3` | `sector.ogg` | [SRG774](https://opengameart.org/content/dark-sci-fi-audio-pack) | CC0 1.0 |
| `chapter-3.mp3` | `01_-_it_is_dangerous_to_be_lonely_without_a_sword.ogg` | [Ragnar Random](https://opengameart.org/content/orchestral-and-world-music-pack) | CC0 1.0 |
| `chapter-4.mp3` | `transmission.ogg` | [SRG774](https://opengameart.org/content/dark-sci-fi-audio-pack) | CC0 1.0 |
| `stage-01.mp3` | `pulse.ogg` | [SRG774](https://opengameart.org/content/dark-sci-fi-audio-pack) | CC0 1.0 |
| `stage-02.mp3` | `sector.ogg` | [SRG774](https://opengameart.org/content/dark-sci-fi-audio-pack) | CC0 1.0 |
| `stage-03.mp3` | `title.ogg` | [SRG774](https://opengameart.org/content/dark-sci-fi-audio-pack) | CC0 1.0 |
| `stage-04.mp3` | `airy.ogg` | [SRG774](https://opengameart.org/content/dark-sci-fi-audio-pack) | CC0 1.0 |
| `stage-05.mp3` | `01_-_it_is_dangerous_to_be_lonely_without_a_sword.ogg` | [Ragnar Random](https://opengameart.org/content/orchestral-and-world-music-pack) | CC0 1.0 |
| `stage-06.mp3` | `sector.ogg` | [SRG774](https://opengameart.org/content/dark-sci-fi-audio-pack) | CC0 1.0 |
| `stage-07.mp3` | `airy.ogg` | [SRG774](https://opengameart.org/content/dark-sci-fi-audio-pack) | CC0 1.0 |
| `stage-08.mp3` | `pulse.ogg` | [SRG774](https://opengameart.org/content/dark-sci-fi-audio-pack) | CC0 1.0 |
| `stage-09.mp3` | `airy.ogg` | [SRG774](https://opengameart.org/content/dark-sci-fi-audio-pack) | CC0 1.0 |
| `stage-10.mp3` | `transmission.ogg` | [SRG774](https://opengameart.org/content/dark-sci-fi-audio-pack) | CC0 1.0 |
| `stage-11.mp3` | `01_-_it_is_dangerous_to_be_lonely_without_a_sword.ogg` | [Ragnar Random](https://opengameart.org/content/orchestral-and-world-music-pack) | CC0 1.0 |
| `stage-12.mp3` | `urgent.ogg` | [SRG774](https://opengameart.org/content/dark-sci-fi-audio-pack) | CC0 1.0 |
| `stage-13.mp3` | `pulse.ogg` | [SRG774](https://opengameart.org/content/dark-sci-fi-audio-pack) | CC0 1.0 |
| `stage-14.mp3` | `sector.ogg` | [SRG774](https://opengameart.org/content/dark-sci-fi-audio-pack) | CC0 1.0 |
| `stage-15.mp3` | `urgent.ogg` | [SRG774](https://opengameart.org/content/dark-sci-fi-audio-pack) | CC0 1.0 |
| `stage-16.mp3` | `airy.ogg` | [SRG774](https://opengameart.org/content/dark-sci-fi-audio-pack) | CC0 1.0 |
| `stage-17.mp3` | `title.ogg` | [SRG774](https://opengameart.org/content/dark-sci-fi-audio-pack) | CC0 1.0 |
| `stage-18.mp3` | `transmission.ogg` | [SRG774](https://opengameart.org/content/dark-sci-fi-audio-pack) | CC0 1.0 |
| `stage-19.mp3` | `01_-_it_is_dangerous_to_be_lonely_without_a_sword.ogg` | [Ragnar Random](https://opengameart.org/content/orchestral-and-world-music-pack) | CC0 1.0 |
| `stage-20.mp3` | `transmission.ogg` | [SRG774](https://opengameart.org/content/dark-sci-fi-audio-pack) | CC0 1.0 |
| `combat.mp3` | `sector.ogg` | [SRG774](https://opengameart.org/content/dark-sci-fi-audio-pack) | CC0 1.0 |
| `boss.mp3` | `Juhani Junkala - Epic Boss Battle [Seamlessly Looping].wav` | [Juhani Junkala / SubspaceAudio](https://opengameart.org/content/boss-battle-music) | CC0 1.0 |
| `raid.mp3` | `urgent.ogg` | [SRG774](https://opengameart.org/content/dark-sci-fi-audio-pack) | CC0 1.0 |

## Sound effects

| Shipped file | Original | Kenney source | License |
| --- | --- | --- | --- |
| `click.wav` | `click_002.ogg` | [Kenney Interface Sounds](https://kenney.nl/assets/interface-sounds) | CC0 1.0 |
| `xp.wav` | `handleSmallLeather2.ogg` | [Kenney](https://kenney.nl/assets/rpg-audio) | CC0 1.0 |
| `confirm.wav` | `metalLatch.ogg` | [Kenney](https://kenney.nl/assets/rpg-audio) | CC0 1.0 |
| `upgrade.wav` | `822397__sinny__small-metal-clasp-open-close-switching.mp3` | [_sinny_](https://freesound.org/people/_sinny_/sounds/822397/) | CC0 1.0 |
| `error.wav` | `bookClose.ogg` | [Kenney](https://kenney.nl/assets/rpg-audio) | CC0 1.0 |
| `hurt.wav` | `517744__danlucaz__punch.wav` | [danlucaz](https://freesound.org/people/danlucaz/sounds/517744/) | CC0 1.0 |
| `hurt2.wav` | `517744__danlucaz__punch.wav` | [danlucaz](https://freesound.org/people/danlucaz/sounds/517744/) | CC0 1.0 |
| `blade.wav` | `547040__cogfirestudios__hit-swing-sword-small-2.wav` | [CogFireStudios](https://freesound.org/people/CogFireStudios/sounds/547040/) | CC0 1.0 |
| `blade2.wav` | `547040__cogfirestudios__hit-swing-sword-small-2.wav` | [CogFireStudios](https://freesound.org/people/CogFireStudios/sounds/547040/) | CC0 1.0 |
| `equip.wav` | `822397__sinny__small-metal-clasp-open-close-switching.mp3` | [_sinny_](https://freesound.org/people/_sinny_/sounds/822397/) | CC0 1.0 |
| `shot.wav` | `731942__dledesound__9mm-pistol-gunshots.wav` | [DledeSOUND](https://freesound.org/people/DledeSOUND/sounds/731942/) | CC0 1.0 |
| `shot2.wav` | `731942__dledesound__9mm-pistol-gunshots.wav` | [DledeSOUND](https://freesound.org/people/DledeSOUND/sounds/731942/) | CC0 1.0 |
| `bolt.wav` | `impactTin_medium_003.ogg` | [Kenney](https://kenney.nl/assets/impact-sounds) | CC0 1.0 |
| `ice.wav` | `impactPlate_light_002.ogg` | [Kenney](https://kenney.nl/assets/impact-sounds) | CC0 1.0 |
| `shield.wav` | `impactMetal_light_002.ogg` | [Kenney](https://kenney.nl/assets/impact-sounds) | CC0 1.0 |
| `scan.wav` | `clothBelt2.ogg` | [Kenney](https://kenney.nl/assets/rpg-audio) | CC0 1.0 |
| `blast.wav` | `674906__craigsmith__s18-04-single-explosion-medium-with-reverb.wav` | [craigsmith](https://freesound.org/people/craigsmith/sounds/674906/) | CC0 1.0 |
| `blast2.wav` | `674906__craigsmith__s18-04-single-explosion-medium-with-reverb.wav` | [craigsmith](https://freesound.org/people/craigsmith/sounds/674906/) | CC0 1.0 |
| `gravity.wav` | `impactSoft_heavy_004.ogg` | [Kenney](https://kenney.nl/assets/impact-sounds) | CC0 1.0 |
| `level.wav` | `372756__sgossner__cello-section-tight-pizzicato-e2-pizzt_e1_v2_rr2 (1).wav` | [sgossner](https://freesound.org/people/sgossner/sounds/372756/) | CC0 1.0 |
| `reward.wav` | `372756__sgossner__cello-section-tight-pizzicato-e2-pizzt_e1_v2_rr2 (1).wav` | [sgossner](https://freesound.org/people/sgossner/sounds/372756/) | CC0 1.0 |
| `purchase.wav` | `372756__sgossner__cello-section-tight-pizzicato-e2-pizzt_e1_v2_rr2 (1).wav` | [sgossner](https://freesound.org/people/sgossner/sounds/372756/) | CC0 1.0 |
| `artifact.wav` | `372756__sgossner__cello-section-tight-pizzicato-e2-pizzt_e1_v2_rr2 (1).wav` | [sgossner](https://freesound.org/people/sgossner/sounds/372756/) | CC0 1.0 |
| `evolution.wav` | `doorOpen_2.ogg` | [Kenney](https://kenney.nl/assets/rpg-audio) | CC0 1.0 |
| `fusion.wav` | `doorClose_2.ogg` | [Kenney](https://kenney.nl/assets/rpg-audio) | CC0 1.0 |
| `awakening.wav` | `doorOpen_1.ogg` | [Kenney](https://kenney.nl/assets/rpg-audio) | CC0 1.0 |
| `rail.wav` | `impactMetal_heavy_001.ogg` | [Kenney](https://kenney.nl/assets/impact-sounds) | CC0 1.0 |
| `flame.wav` | `244926__hnhnh__fire-whoosh.wav` | [hnhnh](https://freesound.org/people/hnhnh/sounds/244926/) | CC0 1.0 |
| `echo.wav` | `creak2.ogg` | [Kenney](https://kenney.nl/assets/rpg-audio) | CC0 1.0 |
| `crush.wav` | `impactWood_heavy_003.ogg` | [Kenney](https://kenney.nl/assets/impact-sounds) | CC0 1.0 |

## TEST menu music

The TEST menu plays [Midnight Shadows (Dark Noir Hip Hop) by EvolvingVibes](https://pixabay.com/music/alternative-hip-hop-midnight-shadows-dark-noir-hip-hop-615386/) under the [Pixabay Content License](https://pixabay.com/service/license-summary/). Playback references the version already hosted by the AIU project. The bundled `menu.mp3` remains the CC0 fallback for offline playback.

The Android TEST APK integrates the selected track as its launch and menu soundtrack. The APK build downloads the pinned version and verifies its SHA-256 before and after packaging.
