// Opt-in local profiling: open the page with ?sceneProfile before its hash route.
export function sceneDiagnostics(canvas: HTMLCanvasElement) {
  if (!new URLSearchParams(window.location.search).has('sceneProfile')) return null
  let previous = 0, published = 0
  const gaps: number[] = [], costs: number[] = []
  const percentile = (values: number[], fraction: number) => [...values].sort((a, b) => a - b)[Math.floor((values.length - 1) * fraction)] ?? 0
  return (now: number, cost: number, calls: number, triangles: number, shadow: boolean) => {
    if (previous) gaps.push(now - previous)
    previous = now
    costs.push(cost)
    if (gaps.length > 180) gaps.shift()
    if (costs.length > 180) costs.shift()
    if (now - published < 1000) return
    published = now
    canvas.dataset.profile = JSON.stringify({
      frames: gaps.length, frameMedian: +percentile(gaps, .5).toFixed(1), frameP95: +percentile(gaps, .95).toFixed(1),
      renderMedian: +percentile(costs, .5).toFixed(1), renderP95: +percentile(costs, .95).toFixed(1), calls, triangles, shadow,
    })
  }
}
