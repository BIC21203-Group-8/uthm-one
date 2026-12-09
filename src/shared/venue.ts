// Room codes like "I-B8-T2-GS" are one name, but browsers happily wrap a line after any hyphen,
// leaving "I-B8-T2-" on one line and "GS" on the next. An invisible word joiner after each
// hyphen keeps the code together.
export function venue(code: string) {
  return code.replaceAll("-", "-⁠");
}
