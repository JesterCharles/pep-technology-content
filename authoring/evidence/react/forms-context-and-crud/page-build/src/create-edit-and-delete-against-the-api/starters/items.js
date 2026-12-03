async function addItem(fetch, items, name) {
  const res = await fetch('/api/items', {
    method: 'POST',
    // TODO: send a JSON body, and tell the server it is JSON
    body: { name },
  });
  // TODO: check res.ok, then return a new list with the item
  items.push({ name });
  return items;
}

async function removeItem(fetch, items, id) {
  // TODO: send the DELETE, check ok, return a new array
}
