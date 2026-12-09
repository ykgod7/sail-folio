// 키보드와 임시 터치 입력을 { throttle, steer } 두 값으로 바꾼다.
// throttle: 1 전진, -1 후진, 0 없음 / steer: 1 오른쪽, -1 왼쪽, 0 직진
// 배는 이 두 값만 보므로 입력 방식이 늘어나도 배 코드는 바뀌지 않는다.

// event.key 대신 event.code(물리 키 위치)를 쓴다.
// 한글 입력 상태에서 W를 누르면 key는 'ㅈ'이 되지만 code는 그대로 'KeyW'다.
const KEY_ACTIONS = {
  ArrowUp: 'forward',
  KeyW: 'forward',
  ArrowDown: 'back',
  KeyS: 'back',
  ArrowLeft: 'left',
  KeyA: 'left',
  ArrowRight: 'right',
  KeyD: 'right',
}

// 임시 터치: 화면 중앙에서 이만큼(화면 절반 폭 대비)은 직진으로 본다
const TOUCH_DEAD_ZONE = 0.15
// 중앙에서 이 거리부터 최대로 돈다
const TOUCH_FULL_STEER = 0.65

export class Input {
  constructor(touchTarget) {
    this.state = { throttle: 0, steer: 0 }
    this.pressedKeys = new Set()
    this.touch = null

    window.addEventListener('keydown', (event) => {
      if (!KEY_ACTIONS[event.code]) return
      event.preventDefault() // 방향키가 페이지를 스크롤하지 않게
      this.pressedKeys.add(event.code)
      this.updateState()
    })
    window.addEventListener('keyup', (event) => {
      this.pressedKeys.delete(event.code)
      this.updateState()
    })
    // 키를 누른 채 다른 창으로 가면 keyup이 오지 않아 배가 계속 간다. 포커스를 잃으면 모두 뗀다.
    window.addEventListener('blur', () => {
      this.pressedKeys.clear()
      this.touch = null
      this.updateState()
    })

    // 임시 터치 입력 (M3에서 설계한 터치 조작으로 교체한다)
    // 누르고 있으면 전진, 누른 위치가 중앙보다 왼쪽/오른쪽이면 그쪽으로 돈다.
    touchTarget.addEventListener('pointerdown', (event) => {
      if (event.pointerType !== 'touch' || this.touch) return
      this.touch = { id: event.pointerId, x: event.clientX }
      this.updateState()
    })
    touchTarget.addEventListener('pointermove', (event) => {
      if (this.touch?.id !== event.pointerId) return
      this.touch.x = event.clientX
      this.updateState()
    })
    const endTouch = (event) => {
      if (this.touch?.id !== event.pointerId) return
      this.touch = null
      this.updateState()
    }
    touchTarget.addEventListener('pointerup', endTouch)
    touchTarget.addEventListener('pointercancel', endTouch)
  }

  updateState() {
    const actions = new Set([...this.pressedKeys].map((code) => KEY_ACTIONS[code]))
    let throttle = (actions.has('forward') ? 1 : 0) - (actions.has('back') ? 1 : 0)
    let steer = (actions.has('right') ? 1 : 0) - (actions.has('left') ? 1 : 0)

    if (this.touch) {
      throttle = 1
      const offset = (this.touch.x / window.innerWidth) * 2 - 1 // 왼쪽 끝 -1 ~ 오른쪽 끝 1
      const amount = (Math.abs(offset) - TOUCH_DEAD_ZONE) / (TOUCH_FULL_STEER - TOUCH_DEAD_ZONE)
      steer = Math.sign(offset) * Math.min(Math.max(amount, 0), 1)
    }

    this.state.throttle = throttle
    this.state.steer = steer
  }
}
