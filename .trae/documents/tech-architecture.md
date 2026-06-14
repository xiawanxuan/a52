## 1. 架构设计

```mermaid
graph TB
    subgraph "前端层"
        UI["React UI 组件"]
        R3F["@react-three/fiber 3D 渲染"]
        Store["Zustand 状态管理"]
    end

    subgraph "业务逻辑层"
        Engine["古坐标换算数学引擎"]
        Parser["CSV 导入解析器"]
        Exporter["换算结果导出工具"]
        EventBus["事件总线"]
    end

    subgraph "数据层"
        LS["localStorage 本地缓存"]
        Sample["星表样本数据"]
    end

    UI --> Store
    R3F --> Store
    UI --> EventBus
    EventBus --> Engine
    EventBus --> Parser
    EventBus --> Exporter
    Engine --> Store
    Parser --> Store
    Store --> LS
    Store --> Sample
```

## 2. 技术说明

- **前端框架**：React 18 + TypeScript + Vite
- **3D 渲染**：Three.js + @react-three/fiber + @react-three/drei
- **样式**：TailwindCSS 3
- **状态管理**：Zustand
- **初始化工具**：vite-init (react-ts 模板)
- **后端**：无（纯前端，所有计算在客户端完成）
- **数据库**：localStorage（缓存历史参数）

### 关键依赖
| 依赖 | 版本 | 用途 |
|------|------|------|
| three | ^0.170 | 3D 天球渲染核心 |
| @react-three/fiber | ^8 | React Three.js 集成 |
| @react-three/drei | ^9 | 3D 辅助工具（OrbitControls、Line 等） |
| zustand | ^4 | 全局状态管理 |
| papaparse | ^5 | CSV 解析 |
| file-saver | ^2 | 文件导出 |
| lucide-react | ^0.460 | 图标库 |

## 3. 路由定义

| 路由 | 用途 |
|------|------|
| / | 主页面（单页应用，所有功能集成） |

## 4. API 定义

无后端 API，所有计算在前端完成。

### 核心 TypeScript 类型定义

```typescript
interface AncientCoord {
  mansion: string;
  degree: number;
  fraction: number;
  coordType: 'equatorial' | 'ecliptic';
}

interface J2000Coord {
  ra: number;
  dec: number;
}

interface PrecessionParams {
  obliquity: number;
  epochYear: number;
  longitudeOfPeriapsis: number;
}

interface StarPoint {
  id: string;
  name: string;
  mansion: string;
  ancientCoord: AncientCoord;
  j2000Coord: J2000Coord | null;
  constellationGroup: string;
}

interface ConversionLog {
  timestamp: number;
  input: AncientCoord;
  output: J2000Coord;
  params: PrecessionParams;
}

interface AppConfig {
  precession: PrecessionParams;
  timezone: number;
  lastUpdated: number;
}
```

## 5. 服务器架构图

无后端服务器。

## 6. 数据模型

### 6.1 数据模型定义

```mermaid
erDiagram
    StarPoint ||--o| J2000Coord : "换算结果"
    StarPoint {
        string id PK
        string name
        string mansion
        string constellationGroup
    }
    AncientCoord {
        string mansion
        number degree
        number fraction
        string coordType
    }
    J2000Coord {
        number ra
        number dec
    }
    PrecessionParams {
        number obliquity
        number epochYear
        number longitudeOfPeriapsis
    }
    AppConfig {
        number timezone
        number lastUpdated
    }
```

### 6.2 文件结构

```
src/
├── engine/
│   └── coordEngine.ts          # 古坐标换算数学引擎
├── renderer/
│   ├── CelestialSphere.tsx      # 天球球面3D渲染组件
│   ├── StarPoints.tsx           # 星点粒子系统
│   ├── ReferenceLines.tsx       # 赤道/黄道参考线
│   └── materials.ts             # 材质着色配置
├── parser/
│   └── csvParser.ts             # CSV导入解析器
├── exporter/
│   └── resultExporter.ts        # 换算结果导出工具
├── bus/
│   └── eventBus.ts              # 组件事件总线
├── store/
│   └── useAppStore.ts           # Zustand 全局状态
├── data/
│   └── sampleStars.ts           # 星表样本数据
├── types/
│   └── index.ts                 # 全局类型定义
├── components/
│   ├── ConfigPanel.tsx          # 参数配置面板
│   ├── ImportPanel.tsx          # 批量导入区
│   ├── LogPanel.tsx             # 换算日志区
│   └── ExportButtons.tsx        # 导出按钮组
├── App.tsx
├── main.tsx
└── index.css
```
