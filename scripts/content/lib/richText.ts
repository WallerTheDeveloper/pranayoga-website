import { isPlainObject } from './values'

/** A copy of a Lexical tree with `from` replaced by `to` in every text node. */
export function replaceInText<T>(node: T, from: string, to: string): T {
  if (Array.isArray(node)) return node.map((child: unknown) => replaceInText(child, from, to)) as T
  if (!isPlainObject(node)) return node
  return Object.fromEntries(
    Object.entries(node).map(([key, value]) => [
      key,
      key === 'text' && node.type === 'text' && typeof value === 'string'
        ? value.split(from).join(to)
        : replaceInText(value, from, to),
    ]),
  ) as T
}
