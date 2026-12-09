import * as THREE from 'three'

// 맑은 오전 기본값. 최종 색과 조명은 M1 룩 테스트에서 정한다.
const SKY_COLOR = 0xcfe3e8
const OCEAN_COLOR = 0x4aa3a0
const MARKER_COLOR = 0xe39b3a

const OCEAN_SIZE = 1000
const MARKER_SPACING = 30
const MARKER_ROWS = 9

export function createWorld(scene) {
  // 배경과 안개를 같은 색으로 두면 바다 끝이 수평선에서 하늘로 자연스럽게 사라진다
  scene.background = new THREE.Color(SKY_COLOR)
  scene.fog = new THREE.Fog(SKY_COLOR, 50, 250)

  // 하늘빛(위)과 바다빛(아래)으로 그늘진 면을 채우고, 비스듬한 해가 면의 밝기 차이를 만든다
  const hemisphere = new THREE.HemisphereLight(0xe3f2ff, 0x3b7f7c, 1.5)
  const sun = new THREE.DirectionalLight(0xfff2dd, 2.5)
  sun.position.set(-40, 50, 30)
  scene.add(hemisphere, sun)

  const ocean = new THREE.Mesh(
    new THREE.PlaneGeometry(OCEAN_SIZE, OCEAN_SIZE),
    new THREE.MeshLambertMaterial({ color: OCEAN_COLOR }),
  )
  ocean.rotation.x = -Math.PI / 2
  scene.add(ocean, createMarkers())

  return {
    // 바다는 배를 따라다니는 큰 평면이다. 단색이라 평면이 움직여도 보이지 않으므로 끝없는 바다처럼 보인다.
    update(focus) {
      ocean.position.x = focus.x
      ocean.position.z = focus.z
    },
  }
}

// 단색 바다는 배가 움직여도 화면에 변화가 없어 이동이 보이지 않는다.
// 위치 기준점으로 임시 말뚝을 격자로 세운다. (InstancedMesh 하나라 드로우콜 1회)
function createMarkers() {
  const geometry = new THREE.CylinderGeometry(0.4, 0.4, 2, 6)
  geometry.translate(0, 1, 0)
  const material = new THREE.MeshLambertMaterial({ color: MARKER_COLOR })
  const markers = new THREE.InstancedMesh(geometry, material, MARKER_ROWS * MARKER_ROWS - 1)

  const matrix = new THREE.Matrix4()
  const half = (MARKER_ROWS - 1) / 2
  let index = 0
  for (let row = 0; row < MARKER_ROWS; row++) {
    for (let col = 0; col < MARKER_ROWS; col++) {
      if (row === half && col === half) continue // 출발 지점은 비워 둔다
      matrix.makeTranslation((col - half) * MARKER_SPACING, 0, (row - half) * MARKER_SPACING)
      markers.setMatrixAt(index++, matrix)
    }
  }
  return markers
}
