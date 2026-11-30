# types/

The core type the boot package declares, an AVRO schema.

| type | |
|---|---|
| `package-manifest.avsc` | `haiccing.basePackageBoot.packageManifest`. The manifest of the packages placed in an mrepo, `{ packages, sources, store }`, its packages an array in deploy order, each a `placedPackage` (nested: `name`, `sha256`, `id`, `entries`, `addons`): the value of the `packages` layer's one topic (`/packages/manifest`). Each field's reader named in its doc. |

Named by its URI in data names, a `doc` on it and on every field. A
record of the topic carrying it is a composition, named by the rule,
not declared: `haiccing/base-package-boot/package-manifest/record`; its
variant laid by the runtime package in every mrepo
(`avro/variants/packages/manifest`).

## Design

- **The type is the package's whose concern its content is**
  (`base-docs-avro`, "Core types"): the manifest of the packages placed
  is this package's, whose deploy writes it, though the runtime reads
  it.
- **Written with**: `mrepo-base-boot`, `place`, a record appended at
  each deploy and each boot (identical records allowed), by code made
  for it, no schema held at runtime. That what it writes is of this
  type is checked at build time, in this package's `types` test, by
  compatibility (`base-docs-avro`, "Build time and runtime apart").
