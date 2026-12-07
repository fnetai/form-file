// Run with: frun test   (after fnode build)
import { test } from 'node:test';
import assert from 'node:assert/strict';

import { React, lib, draw, act } from './env.mjs';

const Form = lib.default;
const { bytesOf, sizeOf, accepts } = lib;
const h = React.createElement;

const q = (selector) => document.querySelector(selector);
const all = (selector) => [...document.querySelectorAll(selector)];
const click = (element) => act(async () => { element.dispatchEvent(new window.MouseEvent('click', { bubbles: true })); });
const ok = () => click(q('.asya-button'));
const message = () => q('.asya-message:not([data-told])')?.textContent;
const told = () => q('[data-told]')?.textContent;
const listed = () => all('[data-files] li').map(row => row.firstChild.textContent);

const file = (name, type, size = 3) => new window.File(['x'.repeat(size)], name, { type });

// Choose files as the picker of the browser gives them.
const choose = (...files) => act(async () => {
  const picker = q('[data-picker]');
  Object.defineProperty(picker, 'files', { configurable: true, value: files });
  picker.dispatchEvent(new window.Event('change', { bubbles: true }));
});

const drop = (...files) => act(async () => {
  const event = new window.Event('drop', { bubbles: true, cancelable: true });
  Object.defineProperty(event, 'dataTransfer', { value: { files } });
  q('[data-zone]').dispatchEvent(event);
});

async function show(input, more = {}) {
  const answers = [];
  const screen = await draw(h(Form, { title: 'File', input, actionAnswer: (value) => answers.push(value), ...more }));
  return { answers, screen };
}

test('one file: chosen, listed with its size, and sent as the file itself', async () => {
  const { answers, screen } = await show({ required: true });

  assert.equal(q('[data-zone]').textContent, 'Choose a fileor drop it here');
  assert.equal(q('[data-zone]').getAttribute('aria-label'), 'Choose a file or drop it here');
  assert.equal(q('[data-picker]').multiple, false);
  await ok();
  assert.equal(message(), 'Please choose a file.');

  const cv = file('cv.pdf', 'application/pdf', 2048);
  await choose(cv);
  assert.deepEqual(listed(), ['cv.pdf2 KB']);

  await ok();
  assert.equal(answers.length, 1);
  assert.deepEqual({ name: answers[0].name, size: answers[0].size, type: answers[0].type }, { name: 'cv.pdf', size: 2048, type: 'application/pdf' });
  assert.equal(answers[0].file, cv, 'the File of the browser, for the flow to send where it wants');
  await screen.remove();
});

test('one file: a second one takes the place of the first, and it can be taken away', async () => {
  const { answers, screen } = await show({});
  await choose(file('a.txt', 'text/plain'));
  await choose(file('b.txt', 'text/plain'));
  assert.deepEqual(listed(), ['b.txt3 B']);

  assert.equal(q('[data-remove]').getAttribute('aria-label'), 'Remove b.txt');
  await click(q('[data-remove]'));
  assert.equal(q('[data-files]'), null);
  await ok();
  assert.deepEqual(answers, [undefined], 'not required: no file is no answer');
  await screen.remove();
});

test('several files: added one after another, up to the most', async () => {
  const { answers, screen } = await show({ multiple: true, max: 2 });
  assert.equal(q('[data-picker]').multiple, true);
  assert.equal(q('[data-zone]').textContent, 'Choose filesor drop them here');

  await choose(file('a.png', 'image/png'));
  await drop(file('b.png', 'image/png'), file('c.png', 'image/png'));
  assert.deepEqual(listed(), ['a.png3 B', 'b.png3 B']);
  assert.equal(told(), 'At most 2 files.');

  await click(all('[data-remove]')[0]);
  assert.equal(told(), undefined, 'what was said goes with the next change');
  await ok();
  assert.deepEqual(answers[0].map(one => one.name), ['b.png']);
  await screen.remove();
});

test('accept and maxSize: a file that may not be sent is not taken, and it is said why', async () => {
  const { answers, screen } = await show({ accept: 'image/*,.pdf', maxSize: '1KB', multiple: true });
  assert.equal(q('[data-picker]').getAttribute('accept'), 'image/*,.pdf');

  await drop(file('notes.txt', 'text/plain'));
  assert.equal(told(), 'notes.txt: this kind of file cannot be sent.');
  assert.deepEqual(listed(), []);

  await choose(file('big.png', 'image/png', 2000), file('ok.PDF', '', 10));
  assert.equal(told(), 'big.png: larger than 1 KB.');
  assert.deepEqual(listed(), ['ok.PDF10 B'], 'the ones that may be sent are taken');

  await ok();
  assert.deepEqual(answers[0].map(one => one.name), ['ok.PDF']);
  await screen.remove();
});

test('sizes and kinds, as the form reads them', () => {
  assert.deepEqual(['10MB', '500 kb', 2048, '1.5GB', 'big'].map(bytesOf), [10485760, 512000, 2048, 1610612736, undefined]);
  assert.deepEqual([3, 2048, 1536, 5 * 1024 ** 2, 3 * 1024 ** 3].map(sizeOf), ['3 B', '2 KB', '1.5 KB', '5 MB', '3 GB']);
  assert.equal(accepts('', { name: 'a.exe', type: '' }), true);
  assert.equal(accepts('.pdf', { name: 'A.PDF', type: '' }), true);
  assert.equal(accepts('image/*', { name: 'a', type: 'image/jpeg' }), true);
  assert.equal(accepts('application/pdf', { name: 'a.pdf', type: 'text/plain' }), false);
});

test('other words, and a change is told to the flow', async () => {
  const changes = [];
  const { screen } = await show({ labels: { choose: 'Dosya seç', drop: 'ya da buraya bırak' }, messages: { required: 'Lütfen bir dosya seçin.' }, required: true, onChange: (change) => changes.push(change.value?.name) });
  assert.equal(q('[data-zone]').textContent, 'Dosya seçya da buraya bırak');
  await ok();
  assert.equal(message(), 'Lütfen bir dosya seçin.');
  await choose(file('a.txt', 'text/plain'));
  assert.equal(changes.at(-1), 'a.txt');
  await screen.remove();
});

test('the answer it gave before is there to start with: one file, or several', async () => {
  const cv = file('cv.pdf', 'application/pdf', 2048);
  let { answers, screen } = await show({ required: true, value: { name: 'cv.pdf', size: 2048, type: 'application/pdf', file: cv } });
  assert.deepEqual(listed(), ['cv.pdf2 KB']);
  await ok();
  assert.equal(answers[0].file, cv, 'sent again as it is, without choosing');
  await screen.remove();

  const [a, b, c] = [file('a.png', 'image/png'), file('b.png', 'image/png'), file('c.png', 'image/png')];
  ({ answers, screen } = await show({ multiple: true, max: 2, value: [a, b, c].map(one => ({ name: one.name, size: one.size, type: one.type, file: one })) }));
  assert.equal(listed().length, 2, 'not more than the most');
  await click(q('[data-remove]'));
  await ok();
  assert.deepEqual(answers[0].map(one => one.file), [b]);
  await screen.remove();

  // What is not an answer of this form (a text, an answer that lost its file as JSON) is no file.
  ({ screen } = await show({ multiple: true, value: ['cv.pdf', { name: 'cv.pdf', size: 1, type: '', file: {} }, null] }));
  assert.deepEqual(listed(), []);
  await screen.remove();
});
