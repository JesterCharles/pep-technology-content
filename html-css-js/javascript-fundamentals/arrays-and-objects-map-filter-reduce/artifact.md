# Arrays and objects: map, filter, reduce

## Objectives

- Create and read object literals and arrays of objects
- Transform an array of objects with map and filter without mutating the original array
- Compute a total with reduce and an explicit initial value

## Teaching

An object literal groups named values, with no class needed: `{ name: "Mug", price: 8 }`. Read a property with a dot, `product.price`, or with brackets when the key is in a variable, `product[field]`. A missing property gives `undefined` rather than an error.

Arrays hold any values and are zero-indexed, and `length` gives the count. API data usually arrives as an array of objects, as below.

```
const team = [{ name: "Ana", role: "dev" }, { name: "Raj", role: "qa" }];
console.log(team[0].name);               // Ana
console.log(team[team.length - 1].role); // qa
```

`filter` keeps the items for which your callback returns a truthy value (one that counts as true). `map` returns one new value per item. Both return a new array and leave the original alone, as long as your callback does not mutate the items.

They chain, because each returns an array:

```
const names = team.filter((p) => p.role === "dev").map((p) => "Dev: " + p.name);
```

This gives `["Dev: Ana"]`; `team` is unchanged.

`reduce` folds an array into one value. Your callback receives the running value and the current item, and returns the next running value. The second argument is the starting value.

```
const sum = nums.reduce((acc, n) => acc + n, 0);
```

Always pass that initial value. Without it, the first item becomes the start, so an array of objects breaks the arithmetic, and an empty array throws a `TypeError`.

Reviewing a teammate's discount code: the sale page looks right, but a later page shows the wrong full price: a classic review and interview catch.

```
const sale = catalog.map((p) => {
  p.price = p.price * 0.5;
  return p;
});
```

## Recap

- Objects group named values and arrays hold ordered ones; API data is usually both. Read a property with a dot, or with brackets when the key is in a variable.
- `filter` selects, `map` transforms and `reduce` folds into one value with an explicit initial value.
- All three return results without changing the array, as long as your callback does not mutate the items.
- To change what a `map` callback returns without touching the original, return a new object.

The Quick reference keeps this syntax handy.

## Cheat sheet

The comment inside the array, or the line after it.

Each item is an object with a `name` and a `price`. Objects in an array literal are separated by commas, and a method on the array can add one too.

Another hint Hint 2 of 2 for Activity 2

The first `console.log`.

Indexes start at zero, so count the second item from there, then add the property with a dot.

const basket = [ { name: "Mug", price: 8 }, { name: "Cap", price: 15 }, // TODO: Add Tea, price 2, to the end // of basket. ]; // TODO: Log the second item's name. console.log(___); // TODO: Log the last item's price, // without a fixed index. console.log(___);

Add a third object with name Tea and price 2 to basket, log the second item's name, then log the last item's price by counting from the end. Expect Cap, then 2.

The callback you pass to `filter`.

It receives one product and should return a true or false value. Look at which property answers that question.

Another hint Hint 2 of 2 for Activity 3

The callback you pass to `map`.

It receives one product and returns one string. Join the name, a colon and a space, then the price.

const products = [ { name: "Mug", price: 8 }, { name: "Cap", price: 15 }, { name: "Bag", price: 40 }, ]; // TODO: Keep only products under 20. const available = ___; // TODO: Turn each into a label. const labels = ___; console.log(labels);

Filter products down to those under 20, then map the kept products to strings such as "Mug: 8". The output is two labels and products stays as written.

The `reduce` callback.

Name its two parameters for what they hold: the total so far and one entry. Return the new total.

Another hint Hint 2 of 2 for Activity 4

After the callback, inside the `reduce` parentheses.

Ask what the total should be before any entry has been counted, then supply that as the second argument.

function basketTotal(entries) { // TODO: Add up cost times count // for every entry with reduce. // TODO: Start the total at 0 so every // basket, even an empty one, // adds up. return ___; } const basket = [ { cost: 8, count: 2 }, { cost: 15, count: 1 }, ]; console.log(basketTotal(basket)); console.log(basketTotal([]));

Return the sum of cost times count across the entries using reduce with an explicit starting value. The output is 31, then 0 for the empty basket.

The callback inside `map`.

`map` returns whatever the callback returns, and here that is the very object from `catalog`. Build a different object for `sale` instead.

const catalog = [ { name: "Mug", price: 8 }, { name: "Cap", price: 16 }, ]; // TODO: Keep catalog's prices unchanged. const sale = catalog.map((p) => { // TODO: Give sale the halved prices. p.price = p.price / 2; return p; }); console.log(sale, catalog);

Make the map callback return a new object with the halved price instead of changing the original. The output shows sale at 4 and 8, and catalog still at 8 and 16.

Quick reference Close Cheat sheet Array and object syntax from this topic, with generic examples SyntaxWhat it doesExample obj`[`name`]`Reads a property whose name is in a variable`row[field]` list`.length`The number of items in an array`list[list.length - 1]` list`.filter(`fn`)`A new array of the items where fn returns true`users.filter((u) => u.active)` list`.map(`fn`)`A new array with one result per item`users.map((u) => u.email)` list`.reduce(`fn`,`start`)`Folds an array into one value, beginning at start`nums.reduce((acc, n) => acc + n, 0)`

## Sources

Checked against these live sources on 2026-11-04 and re-checked on 2026-11-30.

- MDN: Working with objects
- MDN: Array.prototype.filter
- MDN: Array.prototype.map
- MDN: Array.prototype.reduce

## Static interaction alternatives

### predict

Question: what does line 3 print? const prices = [1, 2]; const doubled = prices.map((p) => p * 2); console.log(prices, doubled); Options: [ 1, 2 ] [ 2, 4 ]; [ 2, 4 ] [ 2, 4 ]; [ 1, 2 ] undefined; a TypeError because prices is const. Answer: [ 1, 2 ] [ 2, 4 ]. map builds and returns a new array; the original stays as it was.

### terminal

Add a third object with name Tea and price 2 to basket, log the second item's name, then log the last item's price by counting from the end. Expect Cap, then 2.

### terminal

Filter products down to those under 20, then map the kept products to strings such as "Mug: 8". The output is two labels and products stays as written.

### terminal

Return the sum of cost times count across the entries using reduce with an explicit starting value. The output is 31, then 0 for the empty basket.

### terminal

Make the map callback return a new object with the halved price instead of changing the original. The output shows sale at 4 and 8, and catalog still at 8 and 16.
