export interface SearchOption {
  label: string;
  kind: string;
}

const plain = (text: string) =>
  text
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');

export function filterOptions<T extends SearchOption>(options: T[], query: string): T[] {
  const wanted = plain(query);
  return options.filter((option) => plain(`${option.label} ${option.kind}`).includes(wanted));
}

export function moveSelection(current: number, step: number, total: number): number {
  return total ? (current + step + total) % total : 0;
}
