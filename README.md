# base-package-boot

The boot protocol: it deploys, tears down and redeploys the mrepos linked in an mrepo.

An mrepo that links it can deploy others. A deployed mrepo is built from
a target package's list, placed by its unique URI beside the others
(`<work>/mrepos/local/host`), gets its own runtime, is linked at its
position by a shortcut, and its link is recorded in this mrepo's
`links` layer's index; the packages it is made of in its packages
manifest (`package-manifest`, this package's type). The first mrepo of a host, the boot
mrepo, is put in place by `haiccing/base-component-boot`, which links
this package.

## Links

- [deploy](modules/pear-full-square/mrepo-base-boot/external/deploy/)
- [teardown](modules/pear-full-square/mrepo-base-boot/external/teardown/)
- [redeploy](modules/pear-full-square/mrepo-base-boot/external/redeploy/)
- [howto](howto/)
- [types](types/)
- [test](test/)
- [test-reports](test-reports/)
- [modules](modules/)

## Config

The `boot` protocol's, in `protocol.js`: where each action is offered,
what it takes. Each needs a target: `.`, the mrepo itself, cannot be
deployed or torn down.

| action | offered at | arguments |
|---|---|---|
| `deploy` | any position below `main` | the package, required |
| `teardown` | the same | none |
| `redeploy` | as `deploy` | the package, optional: the one it was deployed from |

A deploy into a Docker container, on the container's own haicc install
(a pair, `--flags container`), is not here now: it comes back with the
container package, when it is brought over.

What a position means its structure says, not this config: the nearest
node above it whose kind is a namespace's, the type its variant names in
the `avro` layer, makes the child's unique URI the path from there down:
`haiccing/base-package-swarm/swarm`, that swarm's peer
(`<swarm>/<name>`); `haiccing/base-package-howto/howtos`, the path below it
(`haiccing/base-package-crud/howto/notes/boot`); none, it is in its
parent's namespace (`local/host`). No unique URI is a prefix of
another's: a deploy that would make one is refused. A node's kind is the
type of its structure, its variant. A deploy keeps its child's position
in `main` by its folder, an empty `.keep`. The node above it is there first; a position below a
shortcut is another mrepo's, refused. A child's own children
are not torn down with it: only the machine's `haicc boot/teardown`
stops every runtime of the install.

## Package

- `protocol.js`: the `boot` protocol, its config and its actions, from
  `mrepo-base-boot`.
- `main.js`: the dispatcher, the bundle's main, generated.
- `types/`: `package-manifest`, the manifest of the packages placed in
  an mrepo, written by its deploy (`place`), checked in its `types`
  test.
- No structure of its own: the `links` layer is the runtime package's
  (moved there with its index: links are in every mrepo).
