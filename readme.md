# @fnet/form-file

The Flownet form for a question that is answered with a file, or several.

```yaml
- cv:
    form: npm:@fnet/form-file
    props:
      title: Your CV
      description: A PDF, up to 5 MB.
      input:
        accept: .pdf
        maxSize: 5MB
        required: true
    result: cv               # { name: 'cv.pdf', size: 48213, type: 'application/pdf', file: File }
```

- The person touches the place and picks from the device, or drops a file on it. What was
  chosen is listed with its name and size and can be taken away again.
- The form sends the file nowhere. The answer holds the `File` of the browser, and the next
  step of the flow reads it or sends it where it belongs.
- `accept` names the kinds (`image/*,.pdf`), `maxSize` the largest size; a file that may
  not be sent is not taken, and the form says why.
- `multiple: true` takes several files, `max` the most; the answer is then a list.

The reference:
[.justai/expert/reference/form-file.md](https://github.com/fnetai/form-file/blob/main/.justai/expert/reference/form-file.md).
