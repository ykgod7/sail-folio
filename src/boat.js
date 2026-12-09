import * as THREE from 'three'

// 단위: 미터, 초, 라디안
const MAX_FORWARD_SPEED = 12
const MAX_REVERSE_SPEED = 4.5
// 아래 세 값은 "목표값에 다가가는 빠르기"다. 클수록 빨리 따라가고 관성이 약하다.
// 예: 3이면 1초 뒤 목표의 95%에 닿는다 (1 - e^-3).
const ACCELERATION = 3 // 키를 누르고 있을 때
const COASTING = 1.2 // 키를 뗐을 때 (천천히 멈춰 관성이 느껴지게)
const TURN_RESPONSE = 6
const MAX_TURN_RATE = 1.3 // 초당 약 75도

// 프레임 길이(dt)가 달라도 같은 시간 동안 같은 만큼 다가가는 지수 감쇠.
// "매 프레임 10%씩"처럼 쓰면 144Hz 모니터에서 60Hz보다 2.4배 빨리 반응한다.
function damp(current, target, rate, dt) {
  return current + (target - current) * (1 - Math.exp(-rate * dt))
}

export class Boat {
  constructor() {
    this.mesh = createBoxBoat()
    this.position = this.mesh.position
    this.heading = 0 // 라디안. 0이면 -Z 방향(시작 화면의 안쪽)을 본다
    this.speed = 0
    this.turnRate = 0
  }

  update(dt, { throttle, steer }) {
    const maxSpeed = throttle >= 0 ? MAX_FORWARD_SPEED : MAX_REVERSE_SPEED
    const rate = throttle !== 0 ? ACCELERATION : COASTING
    this.speed = damp(this.speed, throttle * maxSpeed, rate, dt)

    // Three.js에서 Y축 양의 회전은 위에서 볼 때 반시계(왼쪽)라 steer와 부호가 반대다
    this.turnRate = damp(this.turnRate, -steer * MAX_TURN_RATE, TURN_RESPONSE, dt)
    this.heading += this.turnRate * dt

    // heading 방향의 앞쪽 벡터는 (-sin, 0, -cos)
    this.position.x -= Math.sin(this.heading) * this.speed * dt
    this.position.z -= Math.cos(this.heading) * this.speed * dt
    this.mesh.rotation.y = this.heading
  }
}

// M0용 박스 배. 앞뒤를 알아볼 수 있게 선실을 뒤쪽에 얹는다. 배 모델은 M1에서 정한다.
function createBoxBoat() {
  const boat = new THREE.Group()

  const hull = new THREE.Mesh(
    new THREE.BoxGeometry(1.8, 0.9, 4),
    new THREE.MeshLambertMaterial({ color: 0xf1ece0 }),
  )
  hull.position.y = 0.25 // 바닥 0.2m가 물에 잠긴다

  const cabin = new THREE.Mesh(
    new THREE.BoxGeometry(1.3, 0.9, 1.4),
    new THREE.MeshLambertMaterial({ color: 0xb4493b }),
  )
  cabin.position.set(0, 1.15, 0.8)

  boat.add(hull, cabin)
  return boat
}
