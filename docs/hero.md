# Homepage artwork

The homepage and [social preview](../src/img/og-default.jpg) use the [fleet photo](../src/img/bd7.jpg). Keep the AVIF candidates and sizes in the homepage preload and picture element identical. Run `npm run og` to rebuild the social preview.

## Previous artwork

The built-in ImageGen tool created an illustrative driving scene using [the fleet photo](../src/img/bd7.jpg) as the vehicle reference. The blue truck now carries the KV plate prefix in both images.

The [driving scene](../src/img/transport.jpg) and its four AVIF variants are retained for reference.

## Plate update

The built-in ImageGen tool edited a close crop of the plate. Only the two generated letters were placed back into the artwork and the fleet photo. Keep the KV prefix when rebuilding the [fleet preview](../src/img/bd7-small.avif), [full AVIF](../src/img/bd7.avif), [WebP](../src/img/bd7.webp) and the homepage images listed above. Run `npm run og` after replacing the homepage JPEG.

> Edit target: this single close crop of the blue Beli Drim truck's front number plate, a small detail of a website photo. Exact text replacement only. Replace just the two black letters “BG” between the blue strip and the small red crest with the two distinct uppercase Latin letters “KV” (K and V, for Kraljevo). Both letters must be very clearly legible, with a small gap between them, upright bold condensed black number-plate type, aligned with the digits. Keep the digits 1711, red separator and IT at the right unchanged. Preserve everything else including the original white/grey surface, blue stripe, red crest, angled frame, lighting, framing and black grille. No new elements, no annotations, no other writing, no zoom, no change to composition. Return the same full horizontal crop.

## Generation prompt

> Create a photorealistic 2.2:1 ultra-wide panoramic advertising photograph for a Serbian trucking company. Use the leading blue Mercedes Actros tractor and its pale silver curtain-side trailer in the supplied fleet photo as the exact reference for the vehicle, colors, branding and proportions. Show just this one truck now driving on a sweeping paved highway between forested mountains in Serbia just before sunset. Dynamic low tracking camera at the front three-quarter angle, looking toward its near side. IMPORTANT composition: the truck is driving towards the LEFT of the picture, with the entire blue cab centered at 68 percent horizontal and 53 percent vertical, the trailer receding to the right of frame. Make the cab large and imposing, filling about 54 percent of image height, roof and all wheels visible. The LEFT 50 percent stays open atmospheric negative space with shadowed indigo mountain ranges and the curving asphalt and guardrail trailing into the distance. Behind the truck a luminous warm amber streak of setting sun just above hazy layered mountain ridges, deep cinematic evening blue sky with textured clouds. Dark, high contrast, authentic premium automotive photography, razor-sharp detailed blue cab, glowing headlights, subtle motion streaks on road and spinning wheels. Realistic reflection on windshield. Preserve the exact crisp white Cyrillic lettering "БЕЛИ ДРИМ" across the blue visor. Blue Cyrillic "БЕЛИ ДРИМ" with the reference mountain symbol on trailer. No other cars, no additional writing, no titles, no UI elements, no graphic overlays or watermarks.
