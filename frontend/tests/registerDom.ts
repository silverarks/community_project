import { GlobalRegistrator } from "@happy-dom/global-registrator";

// Testing Library가 불러올 때 document를 확인하므로 setup.ts보다 먼저 실행합니다.
GlobalRegistrator.register();
