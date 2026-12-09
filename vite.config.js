import { defineConfig } from 'vite'

export default defineConfig({
  // 상대 경로로 빌드한다. https://ykgod7.github.io/sail-folio/ 같은 하위 경로에서도
  // 저장소 이름을 코드에 박지 않고 그대로 동작한다. (페이지가 하나라 라우팅 문제는 없다)
  base: './',
})
