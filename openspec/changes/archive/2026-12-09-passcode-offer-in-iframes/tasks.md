# Tasks

## 1. Frame script and relay

- [x] 1.1 Add the frame script builder, the parent relay and the frame-offset maths to `passcodeOfferScript.ts`; verify with `test/passcodeOfferFrames.test.ts`, which runs the scripts in a fake nested-frame DOM
- [x] 1.2 Add the relay to the top frame's isolated-world script so it reports child-frame fields with the token; verify with a test that the top script listens for `message` and accepts only its own frames

## 2. Injection into subframes

- [x] 2.1 In `passcodeOffer.ts`, inject the frame script into every subframe on its `dom-ready` (via `frame-created`, and a sweep of `framesInSubtree` on the top frame's `dom-ready`); verify with `npm run typecheck`
- [x] 2.2 Add the CHANGELOG bullet and check the README passcode description still holds; verify `npm run typecheck`, `npm run lint`, `npm test` and `npm run format:check` pass

## Workflow follow-up

- Archive the change with `/openspec-archive` and commit.
