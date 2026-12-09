// 주소 끝에 ?debug를 붙이면 뜨는 측정용 오버레이. 실제 기기에서 성능 기준(6절)을 재는 데 쓴다.
const SAMPLE_SECONDS = 0.5

export class DebugStats {
  constructor(renderer) {
    this.renderer = renderer
    this.element = document.createElement('pre')
    this.element.className = 'debug-stats'
    document.body.append(this.element)
    this.frames = 0
    this.sampleStart = performance.now()
  }

  // renderer.render() 직후에 부른다. renderer.info는 마지막 프레임의 값이다.
  update() {
    this.frames++
    const now = performance.now()
    const elapsed = (now - this.sampleStart) / 1000
    if (elapsed < SAMPLE_SECONDS) return

    const fps = this.frames / elapsed
    const { calls, triangles } = this.renderer.info.render
    const { width, height } = this.renderer.domElement
    this.element.textContent = [
      `${fps.toFixed(0)} fps (${(1000 / fps).toFixed(1)} ms)`,
      `draw calls ${calls}`,
      `triangles ${triangles}`,
      `canvas ${width}×${height} @${this.renderer.getPixelRatio()}x`,
    ].join('\n')

    this.frames = 0
    this.sampleStart = now
  }
}
