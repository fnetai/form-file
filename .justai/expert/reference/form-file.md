---
tags:
  - form-file
  - form
  - question
  - file
  - upload
  - ux
  - typeform
  - flownet
  - reference

summary: |
  The reference for `@fnet/form-file`: the Flownet form for a question that is answered with
  a file, or several. The person picks from the device or drops a file on the form; the form
  sends it nowhere, and the answer holds the file for the flow. The document covers choosing
  and dropping, the step in a flow and its result, every key of `input`, what the answer is
  and what a flow does with it, the kinds and sizes that can be chosen (`accept`,
  `maxSize`), one file or several (`multiple`, `max`), the limits and the symptoms.

queries:
  # Questions
  - "How do I ask for a file in a flow?"
  - "What is @fnet/form-file?"
  - "How do I build a file upload question in a form?"
  - "What does a file question give back to the flow?"
  - "Where does the file of a file question go?"
  - "How do I send a chosen file to a server from a flow?"
  - "How do I allow only pictures or only a PDF?"
  - "How do I limit the size of a file in a form?"
  - "How do I let people choose several files?"
  - "Which Typeform question type does form-file cover?"
  - "Are the chosen files still there when a person goes back to the file question?"

  # Noun/keyword phrases
  - "@fnet/form-file"
  - "form: npm:@fnet/form-file"
  - "file upload question"
  - "input accept maxSize multiple max required"
  - "answer name size type file"
  - "File of the browser"
  - "drop a file"

  # Imperative/task forms
  - "Ask for a photo of a receipt"
  - "Ask for a CV as a PDF of at most 5 MB"
  - "Ask for up to three photos"
  - "Read the text of a chosen file in the next step"

  # Symptoms
  - "Please choose a file."
  - "this kind of file cannot be sent."
  - "larger than 5 MB."
  - "At most 3 files."
  - "the file of the answer is lost when the flow returns JSON"
---

# `@fnet/form-file`

The reference for `@fnet/form-file` 0.1.2, on `@fnet/react-layout-asya`
0.2.5, built with the Flownet CLI after 1.28.0. Each statement about what the form does is a
test in `tests/file.test.mjs`, which gives files to the form in a DOM as the dialog of a
browser and a drop would. The dialog of a real browser and a real drop were not tried (see
"Looking at it").

## What it is for

A question that is answered with a file: a photo of the receipt, a CV, a few pictures of
the damage. The form is the frame of a screen (`@fnet/react-layout-asya`) with a place to
choose a file in it.

- **The person touches the place** and picks from the device, in the dialog the browser
  has for it (on a phone that is the phone's own chooser; not tried on one). At a desk a
  file can also be **dropped** on the place.
- **What was chosen is listed**, each file with its name and its size, and a button to take
  it away again.
- **A file that may not be sent is not taken**, and the form says why at once, not only
  when sending.

## The form sends the file nowhere

Other form tools upload the file to their own storage and give back an address. This form
does not: there is no server of the form. The answer holds the file itself, the `File` of
the browser, and the next step of the flow does with it what the flow is for: reads it,
sends it to the server of the application, puts it in a bucket.

That keeps the form simple and the file where its owner decides. It also means that the
file is only there while the flow runs in the page: it is not text, and it does not survive
being written as JSON (see "The answer").

## In a flow

```yaml
main:
  steps:
    - cv:
        form: npm:@fnet/form-file
        props:
          title: Your CV
          description: A PDF.
          input:
            accept: .pdf
            required: true
        result: cv

    - read:
        call: read-file          # src/read-file.js: export default async ({ file }) => file.text()
        args:
          file: v::cv.file
        result: text

    - finish:
        return:
          name: v::cv.name
          size: v::cv.size
          text: v::text
```

The person chooses, then sends with the button (`OK` unless `controls` says otherwise). The
answer is the result of the step (`result:`, from the Flownet CLI after 1.28.0). A step
that sends the file to a server stands where `read` stands here, and gets the same `File`:
`fetch(url, { method: 'POST', body: file })`, or a `FormData` with the file in it.

## `input`

| Key | Is |
| --- | --- |
| `multiple` | `true`: several files |
| `max` | with `multiple`: the most files |
| `accept` | the kinds that can be chosen, as a file input says them: `image/*,.pdf` |
| `maxSize` | the largest size of one file: a number of bytes, or `10MB`, `500KB`, `1.5GB` |
| `required` | `true`: no file cannot be sent |
| `labels` | the words the form says itself: `choose` (`Choose a file`), `chooseMany` (`Choose files`), `drop` (`or drop it here`), `dropMany` (`or drop them here`), `remove` (`Remove {name}`) |
| `messages` | the words to say: `required`, `type`, `size`, `max` |
| `hint` | the words beside the button, or `false` for none |
| `value` | the answer this form gave before, one or a list: its files are there to start with (from 0.1.2) |
| `onChange` | called with `{ value }`, the answer, when it changes |

The other props are those of the frame: `title`, `description`, `controls`, `progress` and
so on.

## The answer

| | The answer |
| --- | --- |
| one file | `{ name: 'cv.pdf', size: 48213, type: 'application/pdf', file: File }` |
| `multiple` | a list of those, in the order they were chosen |

- **`file`** is the `File` of the browser: what `fetch`, `FormData`, `file.text()` and
  `file.arrayBuffer()` take.
- **`name`, `size` (in bytes) and `type`** are copied beside it, so a step can read them
  without knowing what a `File` is.
- **Without `required`**, nothing chosen can be sent: the answer is `undefined` (with
  `multiple`, an empty list).
- **A `File` is not text.** Written as JSON it becomes `{}`. A flow that returns its
  answers as data returns `name`, `size`, `type` and whatever the step that took the file
  gave back (an address, an id), not the answer as it is.

## One file, or several

- **One file** (the default): choosing another takes the place of the first.
- **`multiple: true`**: each choice is added to the list. With `max`, files over the most
  are not taken, and the form says `At most 3 files.`
- **Taking one away**: the button beside it (`✕`, named `Remove <name>` for a screen
  reader). The same file can be chosen again afterwards.

## The kinds and sizes that can be chosen

`accept` is given to the dialog of the browser, which then offers those kinds. A file that
comes another way (dropped, or picked after "all files") is checked by the form too:

| In `accept` | Takes |
| --- | --- |
| `.pdf` | a file whose name ends so, in any case (`CV.PDF`) |
| `image/*` | a file whose type starts with `image/` |
| `application/pdf` | a file of exactly that type |

Several are written with commas. A file of another kind is not taken:
`notes.txt: this kind of file cannot be sent.`

`maxSize` is the largest size of one file. A larger one is not taken:
`big.png: larger than 5 MB.` Sizes are counted in steps of 1024.

When several files are given at once, those that may be sent are taken and the first
reason is said. What was said goes away with the next change.

`messages.type`, `messages.size` and `messages.max` give other words; `{name}` is the name
of the file and `{n}` the size or the number.

## What a screen reader hears

The place to choose is a button named by its words (`Choose a file or drop it here`). The
files are a list; each has a button named `Remove <name>`. What is said about a file that
was not taken has the role `alert`.

Read from the markup; a screen reader was not run.

## Limits

- **No upload.** See "The form sends the file nowhere".
- **No picture of the file** that was chosen, and no progress: there is nothing in progress
  until a step of the flow sends the file.
- **The whole size of several files** is not limited, only each one.
- **A file to start with is one the form gave before.** `input.value` takes the answer of
  this form (with its `file`), so that a person who comes back to the question finds what
  was chosen: a flow with `features: back: true` gives it back that way. A flow has no
  other `File` to give; a name or an address is not a file, and is left out.
- Not measured: the dialog of a real browser, a real drop, the camera of a phone, a screen
  reader. Choosing and dropping are tested with events in a DOM.

## Symptoms

| Symptom | Cause | Do |
| --- | --- | --- |
| `Please choose a file.` | `required: true` and nothing is chosen | choose a file |
| `<name>: this kind of file cannot be sent.` | the file is not of a kind in `accept` | choose another, or widen `accept` |
| `<name>: larger than <size>.` | the file is larger than `maxSize` | a smaller file, or a larger `maxSize` |
| `At most <n> files.` | more than `max` were given | take one away first |
| the file is `{}` in what the flow returned | a `File` is not text | return `name`, `size`, `type` and what the step that took the file gave back |
| `file.text is not a function` in a step | the step got the answer, not the file | give it `v::answer.file` |

## Looking at it

`frun look` builds the demo page and serves it: `?show=one` asks for a PDF, `?show=many`
for up to three pictures, `?show=picture` for one picture. With `&filled=1` the page gives
the form a few files after it is drawn, to look at the list. Looked at with a headless
Chrome at 390×844, 320×568 and 1280×800, empty and with files; not gone through by hand.

## Tests

`fnode build`, then `frun test`: `tests/file.test.mjs` runs on the built package with React
and a DOM (jsdom) from the workspace of the project, where `frun test` runs them.
