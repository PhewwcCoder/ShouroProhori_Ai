# Solar digital twin

[The SVG renderer](../src/SolarMap.tsx) projects site-local x/y/height coordinates into an isometric rooftop. A building slab, façades and windows establish height. Reusable cell patterns and rack groups represent mounted PV modules. Four selectable array zones correspond to the site’s four inverter records. DC connections terminate at local cabinets and AC collection paths converge at the bus cabinet. The geometry describes a fictional topology; a survey and as-built drawings would be required for an actual installation.

The site session owns the selected inverter. Click, touch, choose from the inverter selector, or use a focused zone’s arrow keys to move between arrays. The adjacent inspector shows the relevant hour, expected and simulated/projected AC, deficit and associated inspection. The replay slider and previous/next buttons choose one of twelve intervals from the same asset profile.

Signal color and text follow the hourly condition. A localized shadow or dust wash illustrates the diagnosed hypothesis; a dropout affects the relevant inverter path. A projected recovery has its own treatment when the operating state qualifies. Other assets remain available as context. Only the selected path animates while energized. Relative output changes the dash speed. The operator can turn flow off; offscreen detection and reduced-motion CSS limit animation.

`deriveCampus` generates both pre-intervention and projected profiles. Fault and recovery controls in [Diagnostics](../src/Diagnostics.tsx) change the shared asset edits. The twin consumes these projected values and source diagnoses directly. Uploaded telemetry lives in a separate analyzer. There is no panel-level instrumentation in the fixtures.

The drawing has four fixed positions per site and a fixed isometric camera. To add a fifth zone, define its spatial anchor and cable route or move positions into a validated layout schema. Check overlap and label placement at desktop widths. Preserve direct selection and hour-specific flow in performance changes.
