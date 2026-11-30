# test/types/

The package's core type checked with the engine, and the manifest `place` writes against it.

The type is in [types/](../../types/): `package-manifest`. No runtime is
started: what the module writes is checked against the type at build
time, by compatibility (`base-docs-avro`, "Build time and runtime
apart").

## What it checks

- **The type**: a valid schema, named by its package, its name its URI,
  a `doc` on it and on every field, each field's reader named; its
  packages, its sources, its store; a package placed, its name, hash,
  id, entries and addons.
- **What `place` writes** (`mrepo-base-boot`): a package placed from a
  sources folder written here into an mrepo built here, twice: a record
  appended each time; the latest's value compatible with the type, and
  valid; the record whole against `package-manifest/record`, composed
  from the runtime package's `record` read from its bundle in the
  sources (`SOURCES`, set by the pre-release; skipped without them).
