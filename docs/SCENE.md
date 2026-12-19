# Alpine crossing · 3D background

The previous SVG background and its three exports have been removed. The current
background is a single Three.js/WebGL scene with a perspective camera, a depth
buffer, directional shadows, atmospheric haze, and a shared film-grain pass.

## What the reference actually does

Inspection of the public HTML and JavaScript on [Ben Congdon's site](https://benjamincongdon.me/)
showed a hybrid renderer, rather than a collection of SVG silhouettes:

- WebP image passes for shoreline, bridge truss, foliage, and lights.
- Day/dusk/night sky and foreground image variants as a fallback.
- Custom WebGL2 shaders for atmospheric sky, clouds, lighting, and water.
- Auxiliary Canvas 2D drawing for animated scene details and compositing.
- Sun/moon calculations tied to a geographic location, weather state, seasonal
  foliage, film grain, and cached scene snapshots.

The public files reveal the browser implementation. They do not establish which
software or art workflow produced the underlying image passes, so this project
does not claim they were made in Blender or copied from a specific 3D model.

## Rendered landscape references

The revised composition/material treatment was informed by these existing 3D scenes:

- [Mountain Viaducts, Blender/Cycles](https://www.turbosquid.com/3d-models/mountain-viaducts-model-1835154):
  terrain continuity, exposed stone, atmospheric depth, forest distribution.
- [Poly Haven Pine Forest](https://polyhaven.com/collections/pine_forest):
  varied conifer silhouettes, ground contact, and consistent outdoor lighting.

These are visual references. Their rendered images, paid models, and textures
are not redistributed in this repository. The geometry, procedural texture,
foliage, shaders, and train used here are original project code.

## Cohesion and geometry

`src/scene/terrain.ts` defines one continuous heightfield and one circular railway
centerline. The centerline drives the bent bridge wall, masonry arch rings,
deck, rails, sleepers, railings, and each of the five train carriages. Motion is
parameterized by arc length, so the train travels at constant speed and each car
faces the track tangent. Piers extend below the sampled terrain to prevent floating
foundations. Vegetation is excluded from the railway corridor.

Stone portals at both abutments lead into real hollow, curved masonry bores.
The terrain includes matching openings and roof cover. Rails, sleepers, floors,
and the overhead contact wire continue inside; dark end walls seal the bores.
Carriages are recycled deep around the bend, after the whole car is hidden,
rather than appearing or disappearing beside the bridge. Opening the viewer or
changing lighting preserves the train's position.

The train has a raked driving cab, framed windows, inset door glazing and steps,
rounded roofs, rooftop ventilation units, articulated pantographs, underframes,
two bogies per carriage, individual wheels and hubs, couplers, and front/rear
marker lights. Pantographs meet the continuous contact wire.

On desktop, the normal page uses a tighter 22° vertical field of view, extending
the bridge into the side gutters. The scene viewer uses the wider 44° composition.
Both modes change only the camera projection; object scale and alignment stay
consistent. A 950ms eased zoom connects them, including when the train is paused.
Portrait screens transition from 52° to 66°. Reduced-motion preferences skip
the camera animation.

All objects share one camera, light setup, fog model, color transform, and depth
buffer. Objects intentionally occlude one another according to their world-space
position. The postprocessing pass adds grain and a restrained vignette to the
entire frame, including the sky, train, and bridge. There are no independently
scaled image layers or SVG clip masks.

The terrain uses a denser mesh with interpolated normals and softened small-scale
height variation, retaining slope-dependent snow and rock colors. Instanced trees
have irregular radial branches with uneven snow deposition. The bridge uses
extruded arch geometry, raised stone voussoirs, and a procedurally generated
masonry color/bump texture. Continuous solar-elevation keyframes adjust the same
scene's lighting, sky, haze, exposure, and window emission.

## Geneva time and daylight

The background starts in live mode. Its date and clock use `Europe/Zurich`,
including the switch between CET and CEST, regardless of the visitor's timezone.
[SunCalc](https://github.com/mourner/suncalc) calculates solar altitude, bearing,
sunrise, and sunset for Geneva (46.2044° N, 6.1432° E). The clock ticks each second;
lighting follows the scene clock at render-frame precision. This works entirely in the browser and
needs no API credentials or hosting configuration.

The landscape viewer shows the actual Geneva clock alongside a scene-time
slider. Drag the slider, scroll over its timeline, or use the arrow keys to
preview another time on the selected day. The solar arc and rise/set labels
follow that day's seasonal daylight. **Time Lapse** cycles the day in 90 seconds;
**Now** resumes the live clock and lighting. Pausing the train is independent of
the clock. Changing time preserves the train's position and the camera framing.
The slider spans the actual civil day: 23 hours at the spring DST change and 25
at the autumn change. Repeated hours have distinct CET/CEST labels.

Night uses the original artistic moonlight, rather than a lunar ephemeris.
Weather and seasonal terrain do not change: this is solar-based lighting for the
existing winter railway scene, not a live weather feed or a geographic view of
Geneva/Vevey. SunCalc's BSD license is included in `public/licenses/suncalc.txt`.

## Review and edit

Select **View the landscape** on the site. Use the time slider, Time Lapse, Now,
and Pause/Play train. Escape or Back to the page returns to the content.
Reduced-motion preferences disable automatic train movement and camera animation.
Time lapse starts only on request. Hidden tabs do not render or advance time lapse;
live time catches up on return. Paused scenes render only when something changes
or the camera is transitioning.

## Frame pacing

A shared monotonic clock drives the renderer directly. Time lapse is independent
of React updates and timer frequency, and wheel movement preserves fractional
minutes. Slider/cursor movement follows animation frames; the isolated text panel
updates at most ten times per second. Opening the viewer starts its UI loop;
closing it stops that loop. Lighting eases over 75ms instead of jumping between
minute buckets. Shadows follow the light each rendered frame when it moves,
rather than advancing in 120ms jumps.

Bridge details are batched by material and shadow state. Each train carriage is
batched separately in its own coordinates, retaining independent track motion,
glowing windows, and tunnel visibility. Nearby trees retain their original branch
detail. Distant trees use fewer, wider branches to retain canopy coverage. Spatial
forest batches allow the view and shadow cameras to cull unseen trees. Because
the camera position stays fixed during zoom, these detail bands never switch or
pop. The control panel uses a translucent fill without a per-frame backdrop blur.

The scene targets 60fps in the viewer and during time changes, and 30fps for
background train motion, subject to device performance. To profile locally, open
`http://127.0.0.1:4173/?sceneProfile=1#/`, enter the viewer, and start Time Lapse.
The canvas's `data-profile` attribute reports rolling frame intervals, CPU render
submission times, draw calls, and triangles. It is opt-in; no measurements are
sent anywhere. Frame intervals include browser/GPU scheduling; CPU submission
time is not a GPU timer. Paused/idle frame gaps are intentional.

- `src/scene/renderAlpine.ts`: world geometry, camera, lights, materials, animation.
- `src/scene/terrain.ts`: terrain and shared railway geometry.
- `src/scene/palette.ts`: solar-elevation lighting keyframes.
- `src/scene/time.ts`: Geneva timezone, solar calculations, and day timeline.
- `src/scene/clock.ts`: monotonic playback, preview, pause/resume, and live modes.
- `src/scene/batch.ts`: transform-preserving geometry batching.
- `src/scene/SceneTimeControls.tsx`: independent controls and frame-synchronized slider.
- `src/scene/SceneExperience.tsx`: React lifecycle, viewer, motion controls.
- `src/scene/scene.css`: page/background composition and responsive controls.

The renderer is dynamically imported, caps pixel density at 1.5, and disposes
GPU resources when unmounted. It requires WebGL. There is
no downloaded model or image dependency. Three.js is installed from npm.

The scene follows the supplied alpine railway reference and is not presented as
a geographic view of Vevey.
