# Preventing cross-site scripting

## Objectives

- Explain how untrusted text inserted with innerHTML can run script
- Render untrusted data with textContent or other safe DOM APIs instead of HTML strings
- Identify the risky sink in a code sample and rewrite it safely

## Teaching

Cross-site scripting (XSS) happens when untrusted data, meaning anything a visitor or another system controls, reaches a page as code. A sink is an API that can turn a string into something active. `innerHTML` parses its string as HTML; `textContent` always treats it as plain text.

The simulator below never runs the input. It parses in an inert document and reports what the page would have created.

The fix is to build elements and insert data as text, never as HTML.

```
const label = document.createElement("span");
label.classList.add("tag");
label.textContent = untrusted;   // always plain text
container.replaceChildren(label);
```

String-escaping by hand is easy to get wrong. Use `textContent`, `createTextNode` and `setAttribute` on safe attributes, so the browser keeps data as data.

Some sinks parse HTML: `innerHTML`, `outerHTML`, `insertAdjacentHTML` and `document.write`. URL attributes such as `href` are risky too, because `javascript:` URLs run code when followed, so check the scheme (the part before the colon, such as `https:`) of untrusted URLs.

Text APIs and ordinary attributes keep data inert. A framework such as React, covered in a later course, escapes text for you, but its raw-HTML escape hatches bring the risk back.

“This puts user data into `innerHTML`” is one of the most common security comments in front-end code review.

A visitor can also supply a link address, such as a profile or website URL. A URL begins with a scheme, the part before the first colon: `https:` opens a page, but `javascript:` runs code when the link is clicked. So an address from a visitor must not reach `href` unchecked. Server validation and a Content Security Policy are extra layers, not a replacement for this care.

## Recap

- Cross-site scripting happens when untrusted data reaches a sink that treats it as code: `innerHTML` reads a string as HTML, while `textContent` always keeps text.
- Build elements and insert data with `textContent`, `createTextNode` or safe attributes, so the browser keeps data as data.
- `innerHTML`, `insertAdjacentHTML` and `javascript:` URLs are the risky ones; check the scheme of any URL a visitor supplies before it reaches `href`.
- Sanitizer libraries, server validation and a Content Security Policy are extra layers, not replacements for safe DOM APIs.

The Quick reference keeps this syntax handy.

## Cheat sheet

The readout under the Untrusted input and Sink choices.

Look for the lines naming elements and event handlers, because those are what turn data into code.

With innerHTML, the image input creates an img element with an onerror handler, which would run. With textContent, the same input is only text. A script tag inserted through innerHTML is created but not run, which does not make innerHTML safe.

The first line of the function body.

Create the paragraph element, then set its class through `classList`, or `className`.

Another hint Hint 2 of 2 for Activity 3

After the paragraph has its text.

Attach it to `card` with a method that does not parse strings as HTML, such as `append`.

function renderComment(card, comment) { // TODO: Make a p with the class note, // and set its text as plain text. // TODO: Put it in card without parsing // any HTML. card.innerHTML = "<p class='note'>" + comment + "</p>"; }

Create the paragraph with createElement, set its class, assign the comment with textContent, then append it to the card. An attack string then stays as visible text.

The row that sets a link address.

Ask what could happen if a visitor supplies the whole URL, including its scheme.

- `el.textContent = name`: Keeps data inert. It always creates text and never parses markup.
- `el.insertAdjacentHTML("beforeend", name)`: Risky sink. It parses its string as HTML, exactly like `innerHTML`.
- `link.href = name`: Risky sink. A `javascript:` URL would run code when followed, so validate the scheme first.
- `el.setAttribute("title", name)`: Keeps data inert. `title` is a plain text attribute. Event handler attributes would be a different story.
- `el.append(document.createTextNode(name))`: Keeps data inert. A text node is only ever text.

The line under the TODO in `addLink`.

Work out the scheme of the URL first: the part before the colon. Set `href` only when it is one of the two allowed schemes.

function addLink(row, url) { const link = document.createElement("a"); link.textContent = "Visit"; // TODO: Set href only when the URL // scheme is http or https. link.href = url; row.append(link); }

addLink must give the link an href only when the URL starts with http: or https:. A URL such as javascript:alert(1) must not become the link address, whatever its letter case.

Quick reference Close Cheat sheet Safe and risky DOM patterns from this topic, with generic examples SyntaxWhat it doesExample el`.textContent =`dataSets plain text; markup stays literal`label.textContent = query` el`.append(document.createTextNode(`data`))`Adds a text node, which is only ever text`row.append(document.createTextNode(city))` el`.innerHTML =`dataRisky: parses the string as HTML`box.innerHTML = reply` text`.startsWith(`prefix`)`True when the text begins with the prefix, such as a URL scheme`"ftp://files.test".startsWith("ftp:")`

## Sources

Retrieved from these live sources on 2026-11-04.

- OWASP: Cross Site Scripting Prevention Cheat Sheet
- OWASP: DOM based XSS Prevention Cheat Sheet
- MDN: Element.innerHTML
- MDN: Content Security Policy

## Static interaction alternatives

### predict

Question: a visitor posts the comment `<img src=x onerror="stealData()">` and the page shows it with `card.innerHTML = "<p>" + comment + "</p>"`. What happens when another visitor views it? Options: the text shows literally with its angle brackets; an img fails to load and stealData() runs; nothing runs because innerHTML never runs scripts; the browser blocks it because the text came from a form. Answer: an img fails to load and stealData() runs. innerHTML parses the string as HTML, so the onerror handler is live.

### explore

With innerHTML, the image input creates an img element with an onerror handler, which would run. With textContent, the same input is only text. A script tag inserted through innerHTML is created but not run, which does not make innerHTML safe.

### terminal

Create the paragraph with createElement, set its class, assign the comment with textContent, then append it to the card. An attack string then stays as visible text.

### explore

- `el.textContent = name`: Keeps data inert. It always creates text and never parses markup.
- `el.insertAdjacentHTML("beforeend", name)`: Risky sink. It parses its string as HTML, exactly like `innerHTML`.
- `link.href = name`: Risky sink. A `javascript:` URL would run code when followed, so validate the scheme first.
- `el.setAttribute("title", name)`: Keeps data inert. `title` is a plain text attribute. Event handler attributes would be a different story.
- `el.append(document.createTextNode(name))`: Keeps data inert. A text node is only ever text.

### terminal

addLink must give the link an href only when the URL starts with http: or https:. A URL such as javascript:alert(1) must not become the link address, whatever its letter case.
