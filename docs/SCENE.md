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
masonry color/bump texture. Noon, sunset, and midnight adjust the same scene's
lighting, sky, haze, exposure, and window emission.

## Review and edit

Select **View the landscape** on the site. Switch between the three light studies
and use Pause/Play train. Escape or Back to the page returns to the content.
Reduced-motion preferences disable automatic train movement and camera animation.
Hidden tabs do not render; paused scenes render only when something changes or
the camera is transitioning.

- `src/scene/renderAlpine.ts`: world geometry, camera, lights, materials, animation.
- `src/scene/terrain.ts`: terrain and shared railway geometry.
- `src/scene/palette.ts`: lighting-control labels.
- `src/scene/SceneExperience.tsx`: React lifecycle, viewer, motion controls.
- `src/scene/scene.css`: page/background composition and responsive controls.

The renderer is dynamically imported, caps pixel density at 1.5 and motion at
24fps, and disposes GPU resources when unmounted. It requires WebGL. There is
no downloaded model or image dependency. Three.js is installed from npm.

This remains the first visual milestone: three lighting studies, rather than a
live local-time/daylight/weather simulation. The scene follows the supplied
alpine railway reference and is not presented as a geographic view of Vevey.
