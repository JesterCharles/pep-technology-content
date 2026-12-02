async function addItem(fetch, items, name) {
  // TODO: send a JSON body, and tell the server it is JSON
  const res = await fetch('/api/items', {
    method: 'POST',
    body: { name },
  });
  // TODO: check res.ok, then return a new list with the item
  items.push({ name });
  return items;
}

async function removeItem(fetch, items, id) {
  // TODO: send the DELETE, check ok, return a new array
}
