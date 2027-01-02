// A copy of the list with one item moved by step places. Nothing moves past an end.
export function moveItem<Item>(items: Item[], index: number, step: number): Item[] {
  const target = index + step;

  if (target < 0 || target >= items.length) {
    return items;
  }

  const moved = [...items];
  const [item] = moved.splice(index, 1);
  moved.splice(target, 0, item);

  return moved;
}
