// Each state crosses as one line of JSON. Split on '\n' alone: JSON leaves U+2028 and U+2029 as they
// are, and node's readline takes both for line ends.
export const lineReader = (onLine: (line: string) => void) => {
  let rest = ''
  return (piece: string) => {
    rest += piece
    for (let at = rest.indexOf('\n'); at >= 0; at = rest.indexOf('\n')) {
      const line = rest.slice(0, at)
      rest = rest.slice(at + 1)
      if (line !== '') onLine(line)
    }
  }
}
