import React from "react";
import Layout from "@fnet/react-layout-asya";

/**
 * A question that is answered with a file: a photo of the receipt, a CV.
 *
 * It is the frame (@fnet/react-layout-asya) with a place to choose a file in it. The person
 * touches it and picks from the device, or drops a file on it. What was chosen is listed
 * with its name and size, and can be taken away again. The form does not send the file
 * anywhere: the answer is the file itself, and where it goes is the flow's business.
 *
 * What is about the file is under `input`:
 *
 *   multiple  true: several files
 *   max       with multiple: the most files
 *   accept    the kinds that can be chosen, as a file input says them: "image/*,.pdf"
 *   maxSize   the largest size of one file: a number of bytes, or "10MB", "500KB"
 *   required  true: no file cannot be sent
 *   labels    the words the form says itself: choose, chooseMany, drop, dropMany, remove
 *   messages  the words to say: required, type, size, max
 *   hint      the words beside the button, or false for none
 *
 * The answer is { name, size, type, file }, where file is the File of the browser. With
 * `multiple` it is a list of them.
 */

const LABELS = {
  choose: 'Choose a file',
  chooseMany: 'Choose files',
  drop: 'or drop it here',
  dropMany: 'or drop them here',
  remove: 'Remove {name}'
};

const MESSAGES = {
  required: 'Please choose a file.',
  type: '{name}: this kind of file cannot be sent.',
  size: '{name}: larger than {n}.',
  max: 'At most {n} files.'
};

const UNITS = { B: 1, KB: 1024, MB: 1024 ** 2, GB: 1024 ** 3 };

// A size as a number of bytes, from a number or words such as "10MB".
export function bytesOf(size) {
  if (typeof size === 'number') return size;
  const found = /^\s*([\d.]+)\s*(B|KB|MB|GB)?\s*$/i.exec(String(size ?? ''));
  return found ? Math.round(Number(found[1]) * UNITS[(found[2] || 'B').toUpperCase()]) : undefined;
}

// A size as a person reads it.
export function sizeOf(bytes) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 ** 2) return `${Math.round(bytes / 102.4) / 10} KB`;
  if (bytes < 1024 ** 3) return `${Math.round(bytes / (1024 ** 2) * 10) / 10} MB`;
  return `${Math.round(bytes / (1024 ** 3) * 10) / 10} GB`;
}

// Whether a file is of a kind `accept` names: ".pdf", "image/*", "application/pdf".
export function accepts(accept, file) {
  const kinds = String(accept || '').split(',').map(kind => kind.trim().toLowerCase()).filter(Boolean);
  if (kinds.length === 0) return true;
  const name = String(file.name || '').toLowerCase();
  const type = String(file.type || '').toLowerCase();
  return kinds.some(kind => (kind.startsWith('.') ? name.endsWith(kind) : kind.endsWith('/*') ? type.startsWith(kind.slice(0, -1)) : type === kind));
}

export default (props) => {
  const input = props.input || {};
  const multiple = input.multiple === true;
  const labels = { ...LABELS, ...input.labels };
  const say = (name, file, n) => (input.messages?.[name] || MESSAGES[name]).replace('{name}', file?.name ?? '').replace('{n}', n ?? '');

  const most = multiple ? (input.max !== undefined ? Number(input.max) : Infinity) : 1;
  const largest = bytesOf(input.maxSize);

  // What the form answered before (input.value: its own answer, one or a list): those files
  // are there to start with. So a person who comes back to the question finds them, and a
  // flow that keeps its screens gives the answer back this way.
  const startWith = () => (Array.isArray(input.value) ? input.value : [input.value])
    .map(item => item?.file)
    .filter(file => file && typeof file.name === 'string')
    .slice(0, most);

  const [files, setFiles] = React.useState(startWith);
  const [told, setTold] = React.useState();
  const [over, setOver] = React.useState(false);
  const picker = React.useRef(null);

  const latest = React.useRef(files);
  latest.current = files;

  const take = (list) => {
    setFiles(list);
    latest.current = list;
  };

  // Take what was chosen or dropped: the ones that may be sent, and say why another may not.
  const add = (chosen) => {
    let said;
    const good = [];
    for (const file of chosen) {
      if (!accepts(input.accept, file)) { said = said || say('type', file); continue; }
      if (largest !== undefined && file.size > largest) { said = said || say('size', file, sizeOf(largest)); continue; }
      good.push(file);
    }

    // One file: the new one takes the place of the old. Several: they are added, up to the most.
    let next = multiple ? [...latest.current, ...good] : (good.length > 0 ? [good[good.length - 1]] : latest.current);
    if (next.length > most) {
      said = said || say('max', undefined, most);
      next = next.slice(0, most);
    }

    setTold(said);
    take(next);
  };

  const remove = (index) => {
    setTold(undefined);
    take(latest.current.filter((_, at) => at !== index));
  };

  // The answer: the same object until the files change.
  const answer = React.useMemo(() => {
    const list = files.map(file => ({ name: file.name, size: file.size, type: file.type, file }));
    if (multiple) return list;
    return list.length > 0 ? list[0] : undefined;
  }, [files, multiple]);

  React.useEffect(() => { input.onChange?.({ value: answer }); }, [answer]);

  const send = (value) => {
    if (typeof props.actionAnswer === 'function') props.actionAnswer(value);
    else props.actionClick?.();
  };

  const onDrop = (event) => {
    event.preventDefault();
    setOver(false);
    add([...(event.dataTransfer?.files || [])]);
  };

  return (
    <Layout
      {...props}
      answer={{ value: answer, required: input.required === true, messages: { required: MESSAGES.required, ...input.messages }, hint: input.hint }}
      actionAnswer={send}
    >
      <input
        ref={picker}
        type="file"
        hidden
        data-picker=""
        multiple={multiple}
        accept={input.accept}
        onChange={(event) => {
          add([...(event.target.files || [])]);
          // The same file can be chosen again after it was taken away.
          event.target.value = '';
        }}
      />

      <button
        type="button"
        data-zone=""
        className="asya-option"
        aria-pressed={over || undefined}
        aria-label={`${multiple ? labels.chooseMany : labels.choose} ${multiple ? labels.dropMany : labels.drop}`}
        onClick={() => picker.current?.click()}
        onDragOver={(event) => { event.preventDefault(); setOver(true); }}
        onDragLeave={() => setOver(false)}
        onDrop={onDrop}
        style={{ flexDirection: 'column', justifyContent: 'center', gap: '0.25rem', minBlockSize: '7rem', textAlign: 'center' }}
      >
        <span style={{ fontWeight: 600 }}>{multiple ? labels.chooseMany : labels.choose}</span>
        <span className="asya-label" style={{ margin: 0, fontWeight: 400 }}>{multiple ? labels.dropMany : labels.drop}</span>
      </button>

      {files.length > 0 && (
        <ul className="asya-options" data-files="" style={{ marginTop: '0.75rem' }}>
          {files.map((file, index) => (
            <li key={`${file.name}-${index}`} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <span style={{ flex: 1, minInlineSize: 0, overflowWrap: 'anywhere' }}>
                {file.name}
                <span className="asya-label" style={{ margin: '0.125rem 0 0', fontWeight: 400 }}>{sizeOf(file.size)}</span>
              </span>
              <button type="button" data-remove="" className="asya-option" aria-label={labels.remove.replace('{name}', file.name)} onClick={() => remove(index)} style={{ inlineSize: '3rem', flex: 'none', justifyContent: 'center', padding: 0 }}>✕</button>
            </li>
          ))}
        </ul>
      )}

      {told !== undefined && <p className="asya-message" data-told="" role="alert" style={{ margin: '0.75rem 0 0' }}>{told}</p>}
    </Layout>
  );
};
