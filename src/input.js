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

// 임시 터치 조이스틱: 처음 누른 지점에서 손가락이 움직인 거리(CSS px)로 조작한다
const TOUCH_DEAD_ZONE = 10 // 이보다 작은 손 떨림은 무시한다
const TOUCH_FULL_RANGE = 60 // 이만큼 밀면 최대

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
    // 플로팅 조이스틱: 처음 누른 지점이 기준점이다. 손가락을 위로 밀면 전진, 아래로 내리면 후진,
    // 옆으로 밀면 그쪽으로 돈다. 가만히 누르고 있으면 멈춘다.
    touchTarget.addEventListener('pointerdown', (event) => {
      if (event.pointerType !== 'touch' || this.touch) return
      const { clientX: x, clientY: y } = event
      this.touch = { id: event.pointerId, startX: x, startY: y, x, y }
      this.updateState()
    })
    touchTarget.addEventListener('pointermove', (event) => {
      if (this.touch?.id !== event.pointerId) return
      this.touch.x = event.clientX
      this.touch.y = event.clientY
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
      // 화면 좌표는 아래로 갈수록 y가 커지므로 위로 민 거리는 startY - y
      throttle = touchAxis(this.touch.startY - this.touch.y)
      steer = touchAxis(this.touch.x - this.touch.startX)
    }

    this.state.throttle = throttle
    this.state.steer = steer
  }
}

// 기준점에서 움직인 거리를 -1~1로 바꾼다. 데드존 밖에서 0부터 시작해 끊김 없이 커진다.
function touchAxis(distance) {
  const amount = (Math.abs(distance) - TOUCH_DEAD_ZONE) / (TOUCH_FULL_RANGE - TOUCH_DEAD_ZONE)
  return Math.sign(distance) * Math.min(Math.max(amount, 0), 1)
}
