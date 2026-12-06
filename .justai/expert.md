---
tags:
  - form-file
  - flownet
  - index
  - form
  - ux

summary: |
  The index for `@fnet/form-file` (repo `fnetai/form-file`): the Flownet form for a question
  answered with a file, or several. It names the reference document, the tests and the demo
  page.

queries:
  # Questions
  - "What is the fnetai/form-file repo?"
  - "Where is the documentation of @fnet/form-file?"
  - "Which version of @fnet/form-file do these documents describe?"

  # Noun/keyword phrases
  - "Index of @fnet/form-file documents"
  - "fnetai/form-file documents"

  # Imperative/task forms
  - "Find the document for a file upload question"
---

# `@fnet/form-file`

The Flownet form for a question that is answered with a file: a photo of the receipt, a CV.
The person picks from the device or drops a file on the form. The form sends the file
nowhere: the answer is the file itself, and where it goes is the flow's business. It is the
frame of a screen (`@fnet/react-layout-asya`) with a place to choose a file in it.

The documents describe `@fnet/form-file` 0.1.1, the first release, on
`@fnet/react-layout-asya` 0.2.5, built with the Flownet CLI after 1.28.0.

## Documents

| Document | Holds |
| --- | --- |
| `expert/reference/form-file.md` | the reference: choosing and dropping, the step in a flow and its result, every key of `input`, what the answer is and what a flow does with it, the kinds and sizes that can be chosen, one file or several, limits, symptoms |

## Sources

| Folder | Holds |
| --- | --- |
| `src/` | `index.js`: the form, and `bytesOf`, `sizeOf`, `accepts` |
| `tests/` | `file.test.mjs`: files chosen and dropped in a DOM, and sent |
| `app/` | a demo page with three forms |
