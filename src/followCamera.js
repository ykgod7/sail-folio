import * as THREE from 'three'

// 배 뒤 위쪽에서 비스듬히 내려다본다. 배는 화면 아래쪽, 수평선은 화면 위쪽 가장자리에 온다.
// 거리는 배가 화면 높이의 약 1/7이 되도록 맞췄다 (브리프 기준 1/8~1/6).
const BACK = 19 // 배 뒤로 떨어진 수평 거리
const UP = 10.5 // 수면에서 카메라 높이
const LOOK_AHEAD = 10.5 // 배보다 이만큼 앞을 바라봐 배가 화면 중앙보다 아래에 놓인다
// 카메라 방향이 배 방향을 따라가는 빠르기. 배보다 늦게 돌아서 선회가 눈에 보인다.
const YAW_RESPONSE = 2.5

export class FollowCamera {
  constructor(camera, boat) {
    this.camera = camera
    this.boat = boat
    this.yaw = boat.heading
    this.lookTarget = new THREE.Vector3()
  }

  update(dt) {
    // 각도 차이를 -π~π로 줄여서 항상 가까운 쪽으로 돈다 (예: 350°→10°는 +20°)
    const diff = this.boat.heading - this.yaw
    const shortest = Math.atan2(Math.sin(diff), Math.cos(diff))
    this.yaw += shortest * (1 - Math.exp(-YAW_RESPONSE * dt))

    const forwardX = -Math.sin(this.yaw)
    const forwardZ = -Math.cos(this.yaw)
    const { x, z } = this.boat.position

    // 위치는 배에 고정하고 방향만 늦게 따라간다. 위치까지 늦추면 속도에 따라 배가 화면에서 밀려난다.
    this.camera.position.set(x - forwardX * BACK, UP, z - forwardZ * BACK)
    this.lookTarget.set(x + forwardX * LOOK_AHEAD, 0, z + forwardZ * LOOK_AHEAD)
    this.camera.lookAt(this.lookTarget)
  }
}
