A map that shows one point, with a skeleton until MapLibre is loaded.

- Use it to show where something is. To let a person choose a point in a form use `MLocationInput`.
- `label` is required: what the map shows, for screen readers.
- `point` is `{ latitude, longitude }` or `null`. `zoom` is 16 with a point, `height` is `18rem`.
- `pickable` makes the marker draggable and a click moves it; `pick` gives the new point. `MLocationInput` does this already.

```vue
<MMap :point="clinic.location" :label="t('clinic.map', { address: clinic.address })" height="14rem" />
```
