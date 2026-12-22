A field that picks a point: a click or a drag on the map, a pasted map link or two numbers typed by hand.

- Use it inside `MField` for any address point in a form. A read-only map is `MMap`.
- `v-model` is `{ latitude, longitude }` rounded to six places, or `null`. A link of Google Maps or Yandex Maps pasted into the field moves the marker.
- A text that is not a point stays in the field and is an error of `MField`; `v-model` keeps the last point and `MForm` does not submit.
- `label` names the map for screen readers. `invalid`, `disabled` and the id come from `MField`.

```vue
<MField :label="t('branch.location')" :hint="t('branch.location_hint')">
  <MLocationInput v-model="branch.location" :label="t('branch.map')" />
</MField>
```
