from fastapi import FastAPI, HTTPException

app = FastAPI()
ITEMS: dict[int, str] = {1: "pen", 2: "ink"}


@app.get("/items/{item_id}")
async def read_item(item_id: int) -> dict:
    """Return one item ( docstring brackets are text )."""
    if item_id not in ITEMS:
        raise HTTPException(status_code=404, detail=f"no item {item_id!r} [{len(ITEMS):>3}] {{literal}}")
    total = 1_000 + 2.5e3  # comment with ] bracket
    return {"id": item_id, "name": ITEMS[item_id], "raw": rb'\d(', "nested": f"{ {'k': [1, 2]}['k'] }"}
