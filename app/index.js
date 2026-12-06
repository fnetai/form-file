import React from "react";
import Layout from "@fnet/react-layout-asya";

import Form from '../src';

// A page to look at the file question with: open it with ?show=<name>.
const shows = {
  one: { title: "Your CV", description: "A PDF, up to 5 MB.", input: { accept: ".pdf", maxSize: "5MB", required: true } },
  many: { title: "Photos of the damage", description: "Up to three.", input: { multiple: true, max: 3, accept: "image/*", required: true } },
  picture: { title: "A photo of the receipt", input: { accept: "image/*" } }
};

// With &filled=1 the page gives the form a few files after it is drawn, as the dialog of a
// browser would, so that the list can be looked at without picking by hand.
function Filled({ children }) {
  React.useEffect(() => {
    if (!new URLSearchParams(window.location.search).get("filled")) return;
    const picker = document.querySelector('[data-picker]');
    const files = [new File(["x".repeat(183000)], "front-door.jpg", { type: "image/jpeg" }), new File(["x".repeat(2400000)], "a-photo-with-a-long-name-taken-in-the-evening.png", { type: "image/png" }), new File(["x"], "notes.txt", { type: "text/plain" })];
    Object.defineProperty(picker, 'files', { configurable: true, value: picker.multiple ? files : [files[0]] });
    picker.dispatchEvent(new Event('change', { bubbles: true }));
  }, []);
  return children;
}

export default function App() {
  const name = new URLSearchParams(window.location.search).get("show") || "one";
  const [answer, setAnswer] = React.useState();

  if (answer !== undefined) {
    const list = Array.isArray(answer) ? answer : [answer];
    return (
      <Layout title="Thank you" description={list.map(one => `${one.name} (${one.size} bytes, ${one.type || 'no type'})`).join(', ')} controls={[{ title: "Again", action: () => setAnswer(undefined) }]} />
    );
  }

  return <Filled><Form key={name} {...(shows[name] || shows.one)} actionAnswer={setAnswer} /></Filled>;
}
