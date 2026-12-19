import type { AnyItem, CoreItem } from "./types";
export function normalizeTags(tags: string): string[] {
  return tags
    .split(",")
    .map((tag) => tag.trim())
    .filter(Boolean);
}
export function activeSorted<T extends CoreItem>(items: T[]): T[] {
  return items
    .filter((item) => item.ativo !== false)
    .sort(
      (a, b) => Date.parse(b.dataPublicacao) - Date.parse(a.dataPublicacao),
    );
}
export function normalizeDuration(value: string): string {
  const parts = value.split(":").map(Number);
  if (parts.some(Number.isNaN)) return value;
  const seconds = parts.pop() ?? 0;
  const minutesPart = parts.pop() ?? 0;
  const hours = parts.pop() ?? 0;
  const minutes = minutesPart + (hours ? hours * 60 : 0);
  return (
    [
      hours ? `${hours} h` : "",
      minutes ? `${minutesPart} min` : "",
      seconds ? `${seconds} s` : "",
    ]
      .filter(Boolean)
      .join(" ") || "0 s"
  );
}
export function searchable(item: AnyItem, query: string): boolean {
  const q = query.toLocaleLowerCase("pt-BR");
  return `${item.titulo} ${item.texto} ${item.tags}`
    .toLocaleLowerCase("pt-BR")
    .includes(q);
}
