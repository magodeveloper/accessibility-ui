# 🏗️ Arquitectura Completa - Ecosistema de Accesibilidad

## 📋 **Índice de Diagramas**
- [1. Arquitectura General del Ecosistema](#1-arquitectura-general-del-ecosistema)
- [2. Flujo de Datos - Proceso de Análisis](#2-flujo-de-datos---proceso-de-análisis)
- [3. Microservicios y Comunicación](#3-microservicios-y-comunicación)
- [4. Servicio de IA - Arquitectura Detallada](#4-servicio-de-ia---arquitectura-detallada)
- [5. Pipeline CI/CD Completo](#5-pipeline-cicd-completo)
- [6. Infraestructura Docker y Redes](#6-infraestructura-docker-y-redes)
- [7. Monitoreo y Observabilidad](#7-monitoreo-y-observabilidad)
- [8. Seguridad y Compliance](#8-seguridad-y-compliance)

---

## **1. Arquitectura General del Ecosistema**

### 🎯 **Proyectos en el Ecosistema:**
- **accessibility-ui**: Frontend React + TypeScript
- **accessibility-gw**: API Gateway + Load Balancer
- **accessibility-mw**: Middleware + Orchestration
- **accessibility-ms-analysis**: Análisis de Accesibilidad
- **accessibility-ms-reports**: Generación de Reportes
- **accessibility-ms-users**: Gestión de Usuarios

```mermaid
graph TB
    subgraph "🖥️ Frontend Layer"
        UI[accessibility-ui<br/>📦 React 19.1.1 + TypeScript 5.9.2<br/>🎨 Material-UI 7.3.1<br/>⚡ Vite 7.1.4<br/>🔧 ESM + Hot Reload<br/>📊 Lighthouse CI Integration]
    end

    subgraph "🚪 API Gateway Layer"
        GW[accessibility-gw<br/>🌐 Gateway + Load Balancer<br/>🔐 Authentication & Authorization<br/>📊 Rate Limiting & Throttling<br/>🔍 Request/Response Logging<br/>⚡ Circuit Breaker Pattern]
    end

    subgraph "🔄 Middleware Layer"
        MW[accessibility-mw<br/>🎯 Business Logic Orchestration<br/>📋 Request Validation<br/>🔄 Service Communication<br/>📊 Metrics Collection<br/>🚨 Error Handling & Retry Logic]
    end

    subgraph "🧬 Microservices Layer"
        subgraph "Core Services"
            MS_ANALYSIS[accessibility-ms-analysis<br/>🔍 Análisis de Accesibilidad<br/>⚙️ axe-core + Equal Access<br/>📏 WCAG 2.2 Validation<br/>🎯 Multi-format Support<br/>📊 Result Normalization]
            
            MS_USERS[accessibility-ms-users<br/>👤 Gestión de Usuarios<br/>🔐 Authentication Services<br/>👥 Role Management<br/>📋 Profile Management<br/>🔑 JWT Token Handling]
            
            MS_REPORTS[accessibility-ms-reports<br/>📊 Generación de Reportes<br/>📈 Analytics & Dashboards<br/>📄 PDF Generation<br/>📊 Chart Creation<br/>📧 Email Notifications]
        end
        
        subgraph "AI Services"
            MS_AI[accessibility-ms-ai-interpreter<br/>🧠 IA Interpretation Service<br/>🤖 OpenAI GPT-4 Integration<br/>🎯 Multi-language Support<br/>💬 Natural Language Explanations<br/>📋 Action Plan Generation]
        end
    end

    subgraph "💾 Data Layer"
        subgraph "Databases"
            POSTGRES[(🐘 PostgreSQL 15<br/>📊 Relational Data<br/>👤 Users & Profiles<br/>📊 Reports & Analytics<br/>🔐 Session Management)]
            
            MONGODB[(🍃 MongoDB 7<br/>📄 Document Storage<br/>🔍 Analysis Results<br/>📋 Configuration Data<br/>🗂️ File Metadata)]
            
            REDIS[(🔴 Redis 7<br/>⚡ Caching Layer<br/>🔄 Session Storage<br/>📊 Rate Limiting Data<br/>🚀 Performance Optimization)]
        end
    end

    subgraph "🌐 External APIs"
        OPENAI[🤖 OpenAI API<br/>GPT-4 Turbo<br/>Claude Integration<br/>Function Calling<br/>Stream Processing]
        
        WCAG_API[♿ WCAG Guidelines API<br/>Standards Validation<br/>Criteria Reference<br/>Best Practices DB]
        
        ANALYTICS[📊 Analytics APIs<br/>Google Analytics<br/>Performance Monitoring<br/>User Behavior Tracking]
    end

    subgraph "📊 Monitoring & Observability"
        PROMETHEUS[📈 Prometheus<br/>Metrics Collection<br/>Alert Rules<br/>Time Series DB<br/>Service Discovery]
        
        GRAFANA[📊 Grafana<br/>Visualization<br/>Custom Dashboards<br/>Alert Management<br/>Multi-source Data]
        
        ELK[📝 ELK Stack<br/>Centralized Logging<br/>Log Analysis<br/>Search & Analytics<br/>Error Tracking]
    end

    %% Connections - Frontend to Gateway
    UI -->|HTTPS/REST API| GW

    %% Gateway to Middleware
    GW -->|Internal Network| MW

    %% Middleware to Services
    MW -->|Service Mesh| MS_ANALYSIS
    MW -->|Service Mesh| MS_USERS
    MW -->|Service Mesh| MS_REPORTS
    MW -->|Service Mesh| MS_AI

    %% Direct Gateway to Services (cuando es necesario)
    GW -.->|Direct Access| MS_ANALYSIS
    GW -.->|Direct Access| MS_USERS

    %% Services to Databases
    MS_ANALYSIS -->|Analysis Storage| MONGODB
    MS_USERS -->|User Data| POSTGRES
    MS_REPORTS -->|Report Data| POSTGRES
    MS_AI -->|Cache & Sessions| REDIS

    %% External API Connections
    MS_ANALYSIS -->|Standards Validation| WCAG_API
    MS_AI -->|Natural Language Processing| OPENAI
    UI -->|Performance Tracking| ANALYTICS

    %% Monitoring Connections
    UI -.->|Metrics| PROMETHEUS
    GW -.->|Metrics| PROMETHEUS
    MW -.->|Metrics| PROMETHEUS
    MS_ANALYSIS -.->|Metrics| PROMETHEUS
    MS_USERS -.->|Metrics| PROMETHEUS
    MS_REPORTS -.->|Metrics| PROMETHEUS
    MS_AI -.->|Metrics| PROMETHEUS

    PROMETHEUS -->|Data Source| GRAFANA
    ELK -.->|Log Visualization| GRAFANA

    %% Styling
    classDef frontend fill:#e3f2fd,stroke:#1565c0,stroke-width:3px,color:#000
    classDef gateway fill:#f3e5f5,stroke:#7b1fa2,stroke-width:3px,color:#000
    classDef middleware fill:#e8f5e8,stroke:#388e3c,stroke-width:3px,color:#000
    classDef microservice fill:#fff3e0,stroke:#f57c00,stroke-width:3px,color:#000
    classDef ai fill:#fce4ec,stroke:#c2185b,stroke-width:3px,color:#000
    classDef database fill:#f1f8e9,stroke:#689f38,stroke-width:3px,color:#000
    classDef external fill:#fff8e1,stroke:#ffa000,stroke-width:3px,color:#000
    classDef monitoring fill:#f9fbe7,stroke:#827717,stroke-width:3px,color:#000

    class UI frontend
    class GW gateway
    class MW middleware
    class MS_ANALYSIS,MS_USERS,MS_REPORTS microservice
    class MS_AI ai
    class POSTGRES,MONGODB,REDIS database
    class OPENAI,WCAG_API,ANALYTICS external
    class PROMETHEUS,GRAFANA,ELK monitoring
```

---

## **2. Flujo de Datos - Proceso de Análisis**

```mermaid
sequenceDiagram
    participant User as 👤 Usuario
    participant UI as 🖥️ accessibility-ui<br/>(Frontend)
    participant GW as 🚪 accessibility-gw<br/>(Gateway)
    participant MW as 🔄 accessibility-mw<br/>(Middleware)
    participant MS_Analysis as 🔍 accessibility-ms-analysis<br/>(Analysis Service)
    participant MS_AI as 🧠 accessibility-ms-ai<br/>(AI Service)
    participant MS_Reports as 📊 accessibility-ms-reports<br/>(Reports Service)
    participant Cache as 🔴 Redis Cache
    participant DB as 💾 Database
    participant OpenAI as 🤖 OpenAI API

    Note over User, OpenAI: 🔄 Flujo Completo de Análisis con IA

    %% 1. Solicitud inicial
    User->>UI: 1. Solicita análisis de URL/HTML
    UI->>UI: 2. Validación de entrada
    UI->>GW: 3. POST /api/analyze<br/>{url, tool, wcag, userId}

    %% 2. Gateway processing
    GW->>GW: 4. Autenticación & Rate Limiting
    GW->>Cache: 5. Verificar cache existente
    
    alt Cache Hit
        Cache-->>GW: ✅ Resultado en cache
        GW-->>UI: 6a. Retorna datos cached
        UI-->>User: 7a. Muestra resultados + interpretación
    else Cache Miss
        %% 3. Middleware orchestration
        GW->>MW: 6b. Forward request con contexto
        MW->>MW: 7. Validación de negocio
        MW->>MS_Analysis: 8. Procesar análisis técnico

        %% 4. Analysis processing
        MS_Analysis->>MS_Analysis: 9. Ejecutar axe-core + Equal Access
        MS_Analysis->>DB: 10. Almacenar resultados raw
        MS_Analysis-->>MW: 11. Retornar análisis normalizado

        %% 5. AI interpretation
        MW->>MS_AI: 12. Solicitar interpretación IA
        MS_AI->>MS_AI: 13. Procesar contexto + prompts
        MS_AI->>OpenAI: 14. Generar interpretación natural
        OpenAI-->>MS_AI: 15. Respuesta interpretada
        MS_AI->>DB: 16. Almacenar interpretación
        MS_AI-->>MW: 17. Retornar interpretación enriquecida

        %% 6. Reports generation (async)
        MW->>MS_Reports: 18. [Async] Generar reporte
        MS_Reports->>MS_Reports: 19. Crear PDF + charts
        MS_Reports->>DB: 20. Almacenar reporte generado

        %% 7. Final response
        MW->>MW: 21. Combinar datos + interpretación
        MW->>Cache: 22. Cachear resultado final
        MW-->>GW: 23. Retornar respuesta completa
        GW-->>UI: 24. Respuesta con análisis + IA
        UI-->>User: 25. Mostrar resultados interpretados
    end

    %% 8. Background notifications
    MS_Reports-->>User: 26. [Async] Notificación de reporte listo

    Note over User, OpenAI: ✅ Proceso completado con interpretación IA
```

---

## **3. Microservicios y Comunicación**

```mermaid
graph LR
    subgraph "🔄 Service Mesh Communication"
        subgraph "accessibility-gw (Port 8080)"
            GW_ROUTES[🚪 Gateway Routes<br/>- /api/analyze<br/>- /api/users<br/>- /api/reports<br/>- /api/ai/interpret<br/>- /api/health]
            GW_LB[⚖️ Load Balancer<br/>Circuit Breaker<br/>Rate Limiting]
            GW_AUTH[🔐 Authentication<br/>JWT Validation<br/>Role-based Access]
        end

        subgraph "accessibility-mw (Port 3001)"
            MW_ORCH[🎯 Orchestrator<br/>Business Logic<br/>Service Coordination]
            MW_VALID[✅ Validation Layer<br/>Request/Response<br/>Schema Validation]
            MW_RETRY[🔄 Retry Logic<br/>Circuit Breaker<br/>Timeout Management]
        end

        subgraph "accessibility-ms-analysis (Port 8081)"
            MS_A_CTRL[🎮 Analysis Controller<br/>- analyzeUrl()<br/>- analyzeHtml()<br/>- batchAnalyze()]
            MS_A_SVC[⚙️ Analysis Service<br/>axe-core Engine<br/>Equal Access Engine<br/>WCAG Validator]
            MS_A_NORM[📊 Result Normalizer<br/>Multi-tool Results<br/>Unified Format]
        end

        subgraph "accessibility-ms-users (Port 8082)"
            MS_U_CTRL[👤 User Controller<br/>- register()<br/>- login()<br/>- profile()]
            MS_U_AUTH[🔑 Auth Service<br/>JWT Generation<br/>Password Hashing<br/>Session Management]
            MS_U_PROF[📋 Profile Service<br/>User Preferences<br/>Settings Management]
        end

        subgraph "accessibility-ms-reports (Port 8083)"
            MS_R_CTRL[📊 Reports Controller<br/>- generatePdf()<br/>- createCharts()<br/>- sendEmail()]
            MS_R_PDF[📄 PDF Generator<br/>Puppeteer<br/>Chart.js Integration<br/>Template Engine]
            MS_R_ANALYTICS[📈 Analytics Service<br/>Data Aggregation<br/>Trend Analysis]
        end

        subgraph "accessibility-ms-ai (Port 8084)"
            MS_AI_CTRL[🧠 AI Controller<br/>- interpretAnalysis()<br/>- generatePlan()<br/>- explainIssues()]
            MS_AI_SVC[🤖 AI Service<br/>OpenAI Integration<br/>Prompt Management<br/>Response Processing]
            MS_AI_CACHE[⚡ AI Cache<br/>Result Caching<br/>Cost Optimization]
        end
    end

    %% Communication Flow
    GW_ROUTES --> MW_ORCH
    MW_ORCH --> MS_A_CTRL
    MW_ORCH --> MS_U_CTRL
    MW_ORCH --> MS_R_CTRL
    MW_ORCH --> MS_AI_CTRL

    MS_A_CTRL --> MS_A_SVC --> MS_A_NORM
    MS_U_CTRL --> MS_U_AUTH --> MS_U_PROF
    MS_R_CTRL --> MS_R_PDF --> MS_R_ANALYTICS
    MS_AI_CTRL --> MS_AI_SVC --> MS_AI_CACHE

    %% Cross-service communication
    MS_A_NORM -.->|Analysis Results| MS_AI_SVC
    MS_AI_SVC -.->|Interpreted Results| MS_R_PDF
    MS_U_AUTH -.->|User Context| MS_A_SVC
    MS_R_ANALYTICS -.->|Usage Metrics| MW_ORCH

    classDef gateway fill:#f3e5f5,stroke:#7b1fa2,stroke-width:2px
    classDef middleware fill:#e8f5e8,stroke:#388e3c,stroke-width:2px
    classDef microservice fill:#fff3e0,stroke:#f57c00,stroke-width:2px
    classDef ai fill:#fce4ec,stroke:#c2185b,stroke-width:2px

    class GW_ROUTES,GW_LB,GW_AUTH gateway
    class MW_ORCH,MW_VALID,MW_RETRY middleware
    class MS_A_CTRL,MS_A_SVC,MS_A_NORM,MS_U_CTRL,MS_U_AUTH,MS_U_PROF,MS_R_CTRL,MS_R_PDF,MS_R_ANALYTICS microservice
    class MS_AI_CTRL,MS_AI_SVC,MS_AI_CACHE ai
```

---

## **4. Servicio de IA - Arquitectura Detallada**

```mermaid
graph TB
    subgraph "🧠 accessibility-ms-ai-interpreter"
        subgraph "🎮 API Layer"
            AI_CTRL[🎯 AI Controllers<br/>- interpretAnalysis()<br/>- generateActionPlan()<br/>- explainForRole()<br/>- compareAnalyses()]
        end
        
        subgraph "⚙️ Service Layer"
            subgraph "Core Services"
                AI_SVC[🤖 AI Service<br/>- OpenAI Integration<br/>- Claude Backup<br/>- Response Processing<br/>- Error Recovery]
                
                PROMPT_SVC[📝 Prompt Service<br/>- Template Management<br/>- Context Injection<br/>- Multi-language Support<br/>- Role-based Prompts]
                
                CACHE_SVC[⚡ Cache Service<br/>- Redis Integration<br/>- TTL Management<br/>- Cache Invalidation<br/>- Cost Optimization]
            end
            
            subgraph "Specialized Services"
                INTERPRET_SVC[🔍 Interpretation Service<br/>- Analysis Processing<br/>- Context Enrichment<br/>- Multi-level Output<br/>- WCAG Mapping]
                
                PLAN_SVC[📋 Action Plan Service<br/>- Priority Calculation<br/>- Resource Estimation<br/>- Timeline Generation<br/>- Task Breakdown]
                
                COMPARE_SVC[⚖️ Comparison Service<br/>- Trend Analysis<br/>- Progress Tracking<br/>- Delta Calculation<br/>- Improvement Metrics]
            end
        end
        
        subgraph "📊 Data Models"
            REQ_MODEL[📥 Request Models<br/>- AIInterpretationRequest<br/>- Context Information<br/>- User Preferences<br/>- Analysis Metadata]
            
            RES_MODEL[📤 Response Models<br/>- Interpretation Response<br/>- Action Plans<br/>- Recommendations<br/>- Risk Assessments]
            
            PROMPT_MODEL[📝 Prompt Models<br/>- Template Definitions<br/>- Variable Mappings<br/>- Output Formats<br/>- Language Variants]
        end
        
        subgraph "🌐 External Integrations"
            OPENAI[🤖 OpenAI API<br/>- GPT-4 Turbo<br/>- Function Calling<br/>- Stream Processing<br/>- Token Management]
            
            CLAUDE[🧠 Claude API<br/>- Anthropic Claude<br/>- Backup Provider<br/>- Specialized Tasks<br/>- Long Context Handling]
        end
        
        subgraph "💾 Storage Layer"
            REDIS_AI[🔴 Redis Cache<br/>- Interpretation Cache<br/>- Session Storage<br/>- Rate Limiting Data<br/>- User Preferences]
            
            MONGO_AI[🍃 MongoDB<br/>- Prompt Templates<br/>- Analysis History<br/>- User Interactions<br/>- Performance Metrics]
        end
    end
    
    %% Flow connections
    AI_CTRL --> INTERPRET_SVC
    AI_CTRL --> PLAN_SVC
    AI_CTRL --> COMPARE_SVC
    
    INTERPRET_SVC --> AI_SVC
    PLAN_SVC --> AI_SVC
    COMPARE_SVC --> AI_SVC
    
    AI_SVC --> PROMPT_SVC
    AI_SVC --> CACHE_SVC
    AI_SVC --> OPENAI
    AI_SVC -.->|Fallback| CLAUDE
    
    PROMPT_SVC --> MONGO_AI
    CACHE_SVC --> REDIS_AI
    
    %% Model relationships
    REQ_MODEL -.-> AI_CTRL
    RES_MODEL -.-> AI_CTRL
    PROMPT_MODEL -.-> PROMPT_SVC

    classDef controller fill:#e3f2fd,stroke:#1565c0,stroke-width:2px
    classDef service fill:#e8f5e8,stroke:#388e3c,stroke-width:2px
    classDef model fill:#fff3e0,stroke:#f57c00,stroke-width:2px
    classDef external fill:#fce4ec,stroke:#c2185b,stroke-width:2px
    classDef storage fill:#f1f8e9,stroke:#689f38,stroke-width:2px

    class AI_CTRL controller
    class AI_SVC,PROMPT_SVC,CACHE_SVC,INTERPRET_SVC,PLAN_SVC,COMPARE_SVC service
    class REQ_MODEL,RES_MODEL,PROMPT_MODEL model
    class OPENAI,CLAUDE external
    class REDIS_AI,MONGO_AI storage
```

---

## **5. Pipeline CI/CD Completo**

```mermaid
graph TB
    subgraph "👨‍💻 Development Phase"
        DEV[🔧 Developer<br/>Local Development]
        FEATURE[🌿 Feature Branch<br/>Git Flow]
        PR[📝 Pull Request<br/>Code Review]
    end
    
    subgraph "🔍 Quality Gates Pipeline"
        subgraph "Code Quality"
            LINT[✨ Linting<br/>ESLint + Prettier<br/>Code Style Validation]
            TYPE[📝 Type Checking<br/>TypeScript Compiler<br/>Type Safety Validation]
            FORMAT[🎨 Code Formatting<br/>Prettier Auto-fix<br/>Import Sorting]
        end
        
        subgraph "Testing Suite"
            UNIT[🧪 Unit Tests<br/>Vitest Runner<br/>85% Coverage Requirement<br/>Fast Feedback Loop]
            
            INTEGRATION[🔗 Integration Tests<br/>API Testing<br/>Component Integration<br/>Service Communication]
            
            E2E[🎭 E2E Tests<br/>Playwright<br/>Cross-browser Testing<br/>User Journey Validation]
        end
        
        subgraph "Security & Compliance"
            SECURITY[🔒 Security Audit<br/>npm audit + Snyk<br/>Vulnerability Scanning<br/>Dependency Check]
            
            A11Y[♿ Accessibility Tests<br/>axe-core Integration<br/>WCAG Compliance<br/>Screen Reader Testing]
            
            SAST[🛡️ SAST Analysis<br/>CodeQL Security<br/>Static Code Analysis<br/>Secret Detection]
        end
        
        subgraph "Performance Validation"
            LIGHTHOUSE[⚡ Lighthouse CI<br/>Performance Metrics<br/>Core Web Vitals<br/>SEO & Best Practices]
            
            BUNDLE[📦 Bundle Analysis<br/>Size Optimization<br/>Tree Shaking Validation<br/>Dependency Analysis]
            
            LOAD_TEST[📈 Load Testing<br/>K6 Performance<br/>Stress Testing<br/>Scalability Validation]
        end
    end
    
    subgraph "🏗️ Build & Package"
        BUILD[🔨 Build Process<br/>Vite Production Build<br/>Asset Optimization<br/>Code Splitting]
        
        DOCKER_BUILD[🐳 Docker Build<br/>Multi-stage Build<br/>Security Scanning<br/>Image Optimization]
        
        PUSH_REGISTRY[📦 Registry Push<br/>GitHub Container Registry<br/>Image Tagging<br/>Vulnerability Report]
    end
    
    subgraph "🚀 Deployment Pipeline"
        subgraph "Staging Environment"
            DEPLOY_STAGE[🎯 Deploy Staging<br/>Docker Compose<br/>Environment Variables<br/>Health Checks]
            
            SMOKE_TEST[💨 Smoke Tests<br/>Critical Path Validation<br/>API Health Checks<br/>Database Connectivity]
            
            E2E_STAGE[🎪 Staging E2E<br/>Full Test Suite<br/>Production-like Data<br/>Performance Validation]
        end
        
        subgraph "Production Environment"
            DEPLOY_PROD[🌟 Production Deploy<br/>Blue/Green Strategy<br/>Zero Downtime<br/>Rollback Capability]
            
            MONITOR[📊 Post-deploy Monitoring<br/>Health Checks<br/>Performance Metrics<br/>Error Rate Monitoring]
            
            ROLLBACK[↩️ Auto Rollback<br/>Health Check Failures<br/>Performance Degradation<br/>Error Rate Threshold]
        end
    end
    
    subgraph "📊 Observability & Feedback"
        METRICS[📈 Metrics Collection<br/>Prometheus<br/>Custom Metrics<br/>Business KPIs]
        
        ALERTS[🚨 Alerting System<br/>Slack Notifications<br/>Email Reports<br/>SMS Escalation]
        
        DASHBOARD[📊 Monitoring Dashboard<br/>Grafana Visualization<br/>Real-time Metrics<br/>Historical Data]
    end

    %% Flow connections
    DEV --> FEATURE --> PR
    PR --> LINT --> TYPE --> FORMAT
    FORMAT --> UNIT --> INTEGRATION --> E2E
    E2E --> SECURITY --> A11Y --> SAST
    SAST --> LIGHTHOUSE --> BUNDLE --> LOAD_TEST
    LOAD_TEST --> BUILD --> DOCKER_BUILD --> PUSH_REGISTRY
    PUSH_REGISTRY --> DEPLOY_STAGE --> SMOKE_TEST --> E2E_STAGE
    E2E_STAGE --> DEPLOY_PROD --> MONITOR
    MONITOR --> ROLLBACK
    ROLLBACK -.-> DEPLOY_STAGE
    
    %% Observability connections
    DEPLOY_PROD --> METRICS --> ALERTS --> DASHBOARD
    MONITOR -.-> METRICS

    classDef development fill:#e3f2fd,stroke:#1565c0,stroke-width:2px
    classDef quality fill:#e8f5e8,stroke:#388e3c,stroke-width:2px
    classDef security fill:#fff8e1,stroke:#ffa000,stroke-width:2px
    classDef performance fill:#f3e5f5,stroke:#7b1fa2,stroke-width:2px
    classDef build fill:#fce4ec,stroke:#c2185b,stroke-width:2px
    classDef deployment fill:#f1f8e9,stroke:#689f38,stroke-width:2px
    classDef monitoring fill:#fff3e0,stroke:#f57c00,stroke-width:2px

    class DEV,FEATURE,PR development
    class LINT,TYPE,FORMAT,UNIT,INTEGRATION,E2E quality
    class SECURITY,A11Y,SAST security
    class LIGHTHOUSE,BUNDLE,LOAD_TEST performance
    class BUILD,DOCKER_BUILD,PUSH_REGISTRY build
    class DEPLOY_STAGE,SMOKE_TEST,E2E_STAGE,DEPLOY_PROD,MONITOR,ROLLBACK deployment
    class METRICS,ALERTS,DASHBOARD monitoring
```

---

## **6. Infraestructura Docker y Redes**

```mermaid
graph TB
    subgraph "🐳 Docker Network: accessibility-network (172.20.0.0/16)"
        subgraph "Frontend Tier (172.20.0.10-19)"
            UI_CONTAINER[📦 accessibility-ui:latest<br/>🌐 Port: 3000<br/>📍 IP: 172.20.0.10<br/>📊 Health: /api/health<br/>🔧 Node.js 20 Alpine]
            
            NGINX_CONTAINER[🌐 nginx:alpine<br/>🔒 Ports: 80, 443<br/>📍 IP: 172.20.0.11<br/>🔐 SSL Termination<br/>⚖️ Load Balancing]
        end
        
        subgraph "API Tier (172.20.0.20-29)"
            GW_CONTAINER[🚪 accessibility-gw:latest<br/>🌐 Port: 8080<br/>📍 IP: 172.20.0.20<br/>⚖️ Load Balancer<br/>🔐 API Gateway]
            
            MW_CONTAINER[🔄 accessibility-mw:latest<br/>🌐 Port: 3001<br/>📍 IP: 172.20.0.21<br/>🎯 Orchestration<br/>📊 Business Logic]
        end
        
        subgraph "Services Tier (172.20.0.30-39)"
            MS_ANALYSIS_CONTAINER[🔍 accessibility-ms-analysis:latest<br/>🌐 Port: 8081<br/>📍 IP: 172.20.0.30<br/>⚙️ axe-core + Equal Access<br/>♿ WCAG Validation]
            
            MS_USERS_CONTAINER[👤 accessibility-ms-users:latest<br/>🌐 Port: 8082<br/>📍 IP: 172.20.0.31<br/>🔐 Auth Service<br/>👥 User Management]
            
            MS_REPORTS_CONTAINER[📊 accessibility-ms-reports:latest<br/>🌐 Port: 8083<br/>📍 IP: 172.20.0.32<br/>📄 PDF Generation<br/>📈 Analytics]
            
            MS_AI_CONTAINER[🧠 accessibility-ms-ai:latest<br/>🌐 Port: 8084<br/>📍 IP: 172.20.0.33<br/>🤖 AI Integration<br/>💬 NLP Processing]
        end
        
        subgraph "Data Tier (172.20.0.40-49)"
            POSTGRES_CONTAINER[🐘 postgres:15-alpine<br/>🌐 Port: 5432<br/>📍 IP: 172.20.0.40<br/>💾 Relational Data<br/>🔒 Encrypted Storage]
            
            MONGODB_CONTAINER[🍃 mongo:7-jammy<br/>🌐 Port: 27017<br/>📍 IP: 172.20.0.41<br/>📄 Document Storage<br/>🔍 Analysis Results]
            
            REDIS_CONTAINER[🔴 redis:7-alpine<br/>🌐 Port: 6379<br/>📍 IP: 172.20.0.42<br/>⚡ Caching Layer<br/>🔄 Session Storage]
        end
        
        subgraph "Monitoring Tier (172.20.0.50-59)"
            PROMETHEUS_CONTAINER[📈 prometheus:latest<br/>🌐 Port: 9090<br/>📍 IP: 172.20.0.50<br/>📊 Metrics Collection<br/>🚨 Alerting Rules]
            
            GRAFANA_CONTAINER[📊 grafana:latest<br/>🌐 Port: 3000<br/>📍 IP: 172.20.0.51<br/>📈 Visualization<br/>📋 Dashboards]
            
            JAEGER_CONTAINER[🔍 jaeger:latest<br/>🌐 Port: 16686<br/>📍 IP: 172.20.0.52<br/>🕵️ Distributed Tracing<br/>🔗 Request Tracking]
        end
    end
    
    subgraph "🌐 External Networks"
        INTERNET[🌍 Internet<br/>External Users<br/>CDN Integration<br/>DNS Resolution]
        
        APIS[🔌 External APIs<br/>OpenAI API<br/>WCAG Guidelines<br/>Analytics Services]
    end

    %% Network Flow - Frontend
    INTERNET -.->|HTTPS| NGINX_CONTAINER
    NGINX_CONTAINER --> UI_CONTAINER
    UI_CONTAINER --> GW_CONTAINER

    %% Network Flow - API Gateway
    GW_CONTAINER --> MW_CONTAINER
    GW_CONTAINER -.->|Direct Access| MS_ANALYSIS_CONTAINER
    GW_CONTAINER -.->|Direct Access| MS_USERS_CONTAINER

    %% Network Flow - Middleware Orchestration
    MW_CONTAINER --> MS_ANALYSIS_CONTAINER
    MW_CONTAINER --> MS_USERS_CONTAINER
    MW_CONTAINER --> MS_REPORTS_CONTAINER
    MW_CONTAINER --> MS_AI_CONTAINER

    %% Network Flow - Data Access
    MS_ANALYSIS_CONTAINER --> MONGODB_CONTAINER
    MS_USERS_CONTAINER --> POSTGRES_CONTAINER
    MS_REPORTS_CONTAINER --> POSTGRES_CONTAINER
    MS_AI_CONTAINER --> REDIS_CONTAINER

    %% Cross-service Communication
    MS_ANALYSIS_CONTAINER -.->|Analysis Results| MS_AI_CONTAINER
    MS_AI_CONTAINER -.->|Interpretations| MS_REPORTS_CONTAINER
    MS_USERS_CONTAINER -.->|Auth Context| MS_ANALYSIS_CONTAINER

    %% External API Connections
    MS_AI_CONTAINER -.->|HTTPS| APIS
    MS_ANALYSIS_CONTAINER -.->|HTTPS| APIS

    %% Monitoring Connections
    UI_CONTAINER -.->|Metrics| PROMETHEUS_CONTAINER
    GW_CONTAINER -.->|Metrics| PROMETHEUS_CONTAINER
    MW_CONTAINER -.->|Metrics| PROMETHEUS_CONTAINER
    MS_ANALYSIS_CONTAINER -.->|Metrics| PROMETHEUS_CONTAINER
    MS_USERS_CONTAINER -.->|Metrics| PROMETHEUS_CONTAINER
    MS_REPORTS_CONTAINER -.->|Metrics| PROMETHEUS_CONTAINER
    MS_AI_CONTAINER -.->|Metrics| PROMETHEUS_CONTAINER

    PROMETHEUS_CONTAINER --> GRAFANA_CONTAINER
    JAEGER_CONTAINER -.->|Traces| GRAFANA_CONTAINER

    classDef frontend fill:#e3f2fd,stroke:#1565c0,stroke-width:2px
    classDef api fill:#f3e5f5,stroke:#7b1fa2,stroke-width:2px
    classDef services fill:#fff3e0,stroke:#f57c00,stroke-width:2px
    classDef data fill:#e8f5e8,stroke:#388e3c,stroke-width:2px
    classDef monitoring fill:#fff8e1,stroke:#ffa000,stroke-width:2px
    classDef external fill:#fce4ec,stroke:#c2185b,stroke-width:2px

    class UI_CONTAINER,NGINX_CONTAINER frontend
    class GW_CONTAINER,MW_CONTAINER api
    class MS_ANALYSIS_CONTAINER,MS_USERS_CONTAINER,MS_REPORTS_CONTAINER,MS_AI_CONTAINER services
    class POSTGRES_CONTAINER,MONGODB_CONTAINER,REDIS_CONTAINER data
    class PROMETHEUS_CONTAINER,GRAFANA_CONTAINER,JAEGER_CONTAINER monitoring
    class INTERNET,APIS external
```

---

## **7. Monitoreo y Observabilidad**

```mermaid
graph TB
    subgraph "📊 Application Monitoring"
        subgraph "🖥️ Frontend Metrics (accessibility-ui)"
            UI_METRICS[📈 Frontend Metrics<br/>📊 Core Web Vitals (LCP, FID, CLS)<br/>🖱️ User Interactions & Click Tracking<br/>❌ JavaScript Error Rates<br/>📱 Device & Browser Analytics<br/>⚡ Bundle Size & Load Times]
        end
        
        subgraph "🌐 API Metrics (All Services)"
            API_METRICS[📊 API Performance<br/>⏱️ Response Time Percentiles (P50, P95, P99)<br/>🔄 Request Throughput (RPS)<br/>❌ Error Rate by Endpoint<br/>📈 Status Code Distribution<br/>🔒 Authentication Success Rate]
        end
        
        subgraph "💼 Business Metrics"
            BIZ_METRICS[📋 Business KPIs<br/>🔍 Daily Analysis Count<br/>👤 Active User Sessions<br/>♿ Accessibility Issue Detection Rate<br/>📊 Feature Adoption Rate<br/>🎯 User Conversion Funnel]
        end
        
        subgraph "🧠 AI Service Metrics"
            AI_METRICS[🤖 AI Performance<br/>⏱️ Interpretation Generation Time<br/>💰 Token Usage & Cost Tracking<br/>✅ Success Rate by Prompt Type<br/>🔄 Cache Hit Rate<br/>📊 User Satisfaction Ratings]
        end
    end
    
    subgraph "🏗️ Infrastructure Monitoring"
        subgraph "⚙️ System Resources"
            SYS_METRICS[🖥️ System Health<br/>📊 CPU Usage (per container)<br/>💾 Memory Utilization<br/>💿 Disk I/O & Storage<br/>🌐 Network Traffic & Bandwidth<br/>🔄 Container Restart Count]
        end
        
        subgraph "🐳 Container Metrics"
            CONTAINER_METRICS[📦 Container Health<br/>🚀 Container Startup Time<br/>📊 Resource Limits & Usage<br/>🔒 Security Scan Results<br/>📈 Image Size & Vulnerability Count<br/>⚡ Auto-scaling Triggers]
        end
        
        subgraph "💾 Database Performance"
            DB_METRICS[🗃️ Database Metrics<br/>⏱️ Query Execution Time<br/>🔗 Connection Pool Usage<br/>📊 Transaction Rate<br/>💿 Storage Usage & Growth<br/>🔄 Replication Lag]
        end
    end
    
    subgraph "📊 Monitoring Stack"
        PROMETHEUS[📈 Prometheus<br/>📊 Metrics Collection & Storage<br/>⚠️ Alert Rule Engine<br/>🕐 Time Series Database<br/>🔍 Service Discovery<br/>📋 Multi-dimensional Data Model]
        
        GRAFANA[📊 Grafana<br/>📈 Advanced Visualization<br/>📋 Custom Dashboards<br/>🚨 Alert Management UI<br/>🔗 Multi-source Data Integration<br/>👥 Role-based Access Control]
        
        ALERT_MANAGER[🚨 AlertManager<br/>📮 Smart Alert Routing<br/>🔕 Alert Deduplication<br/>⏰ Escalation Policies<br/>🔄 Auto-resolution<br/>📊 Alert Analytics]
        
        ELK_STACK[📝 ELK Stack<br/>📚 Centralized Log Collection<br/>🔍 Full-text Search & Analysis<br/>📊 Log Pattern Recognition<br/>🕐 Long-term Log Retention<br/>🔗 Correlation with Metrics]
        
        JAEGER[🕵️ Jaeger Tracing<br/>🔗 Distributed Request Tracing<br/>⏱️ Latency Analysis<br/>🔍 Dependency Mapping<br/>🚨 Performance Bottleneck Detection<br/>📊 Service Map Visualization]
    end
    
    subgraph "🔍 External Monitoring"
        UPTIME_MON[⏰ Uptime Monitoring<br/>🌍 Global Endpoint Health Checks<br/>⏱️ Response Time from Multiple Regions<br/>📱 Mobile & Desktop User Experience<br/>🔒 SSL Certificate Monitoring<br/>📊 Availability SLA Tracking]
        
        ERROR_TRACKING[🐛 Error Tracking<br/>❌ Real-time Exception Monitoring<br/>🔍 Error Context & User Sessions<br/>📊 Error Rate Trends & Patterns<br/>🎯 Performance Issue Detection<br/>👤 User Impact Analysis]
        
        SECURITY_MON[🛡️ Security Monitoring<br/>🔐 Authentication Attempt Tracking<br/>🚨 Suspicious Activity Detection<br/>🔍 Vulnerability Scanning<br/>📊 Security Event Correlation<br/>🛡️ Compliance Reporting]
    end
    
    subgraph "📢 Alerting Channels"
        SLACK[💬 Slack Integration<br/>🚨 Critical Alert Notifications<br/>📊 Daily/Weekly Reports<br/>🤖 ChatOps Commands<br/>📋 Alert Acknowledgment<br/>🔗 Deep Link to Dashboards]
        
        EMAIL[📧 Email Notifications<br/>📊 Scheduled Reports<br/>📈 Weekly Performance Summary<br/>🚨 Escalated Alert Notifications<br/>📋 Maintenance Notifications<br/>📊 Business Metrics Dashboard]
        
        SMS[📱 SMS Alerts<br/>🚨 Critical System Failures<br/>⏰ After-hours Emergency Alerts<br/>🔒 Security Incident Notifications<br/>📊 SLA Breach Warnings<br/>⚡ Auto-escalation Triggers]
        
        WEBHOOK[🔗 Webhook Integration<br/>🎯 Custom Alert Handlers<br/>🔄 Third-party Tool Integration<br/>📊 External System Notifications<br/>🤖 Automated Response Triggers<br/>📋 Audit Trail Creation]
        
        PAGER_DUTY[📞 PagerDuty<br/>⚡ Incident Management<br/>📊 On-call Scheduling<br/>🔄 Escalation Policies<br/>📱 Mobile Incident Response<br/>📋 Post-incident Analysis]
    end

    %% Metrics Flow to Prometheus
    UI_METRICS --> PROMETHEUS
    API_METRICS --> PROMETHEUS
    BIZ_METRICS --> PROMETHEUS
    AI_METRICS --> PROMETHEUS
    SYS_METRICS --> PROMETHEUS
    CONTAINER_METRICS --> PROMETHEUS
    DB_METRICS --> PROMETHEUS

    %% Prometheus to Visualization
    PROMETHEUS --> GRAFANA
    PROMETHEUS --> ALERT_MANAGER

    %% Logs to ELK
    ELK_STACK -.->|Log Visualization| GRAFANA

    %% Tracing Integration
    JAEGER -.->|Trace Visualization| GRAFANA
    JAEGER -.->|Trace-based Alerts| ALERT_MANAGER

    %% External Monitoring Integration
    UPTIME_MON -.->|Availability Metrics| PROMETHEUS
    ERROR_TRACKING -.->|Error Metrics| PROMETHEUS
    SECURITY_MON -.->|Security Events| ALERT_MANAGER

    %% Alert Distribution
    ALERT_MANAGER --> SLACK
    ALERT_MANAGER --> EMAIL
    ALERT_MANAGER --> SMS
    ALERT_MANAGER --> WEBHOOK
    ALERT_MANAGER --> PAGER_DUTY

    %% Feedback Loops
    GRAFANA -.->|Dashboard Links| SLACK
    PAGER_DUTY -.->|Incident Updates| SLACK
    WEBHOOK -.->|Custom Actions| GRAFANA

    classDef application fill:#e3f2fd,stroke:#1565c0,stroke-width:2px
    classDef infrastructure fill:#e8f5e8,stroke:#388e3c,stroke-width:2px
    classDef monitoring fill:#fff3e0,stroke:#f57c00,stroke-width:2px
    classDef external fill:#fce4ec,stroke:#c2185b,stroke-width:2px
    classDef alerting fill:#f3e5f5,stroke:#7b1fa2,stroke-width:2px

    class UI_METRICS,API_METRICS,BIZ_METRICS,AI_METRICS application
    class SYS_METRICS,CONTAINER_METRICS,DB_METRICS infrastructure
    class PROMETHEUS,GRAFANA,ALERT_MANAGER,ELK_STACK,JAEGER monitoring
    class UPTIME_MON,ERROR_TRACKING,SECURITY_MON external
    class SLACK,EMAIL,SMS,WEBHOOK,PAGER_DUTY alerting
```

---

## **8. Seguridad y Compliance**

```mermaid
graph TB
    subgraph "🔐 Security Architecture"
        subgraph "🚪 Authentication & Authorization"
            AUTH_GATEWAY[🔑 Auth Gateway<br/>🎫 JWT Token Validation<br/>🔐 Multi-factor Authentication<br/>👤 Role-based Access Control (RBAC)<br/>🕐 Session Management<br/>🔄 Token Refresh & Rotation]
            
            OAUTH[🌐 OAuth 2.0 / OIDC<br/>🔗 Third-party Identity Providers<br/>👤 Social Login Integration<br/>🏢 Enterprise SSO (SAML)<br/>🔐 Secure Token Exchange<br/>📋 Consent Management]
            
            API_SECURITY[🛡️ API Security<br/>🔑 API Key Management<br/>⏱️ Rate Limiting & Throttling<br/>🔒 Request Signing<br/>🌐 CORS Policy Enforcement<br/>📊 API Usage Analytics]
        end
        
        subgraph "🔒 Data Protection"
            ENCRYPTION[🔐 Encryption at Rest & Transit<br/>🔒 TLS 1.3 for All Communications<br/>💾 Database Field-level Encryption<br/>🗂️ File Storage Encryption<br/>🔑 Key Management Service (KMS)<br/>🔄 Encryption Key Rotation]
            
            DATA_PRIVACY[🛡️ Data Privacy<br/>📋 GDPR Compliance Framework<br/>🗑️ Data Retention Policies<br/>👤 Personal Data Anonymization<br/>📊 Privacy Impact Assessment<br/>🔍 Data Processing Audits]
            
            PII_PROTECTION[👤 PII Protection<br/>🔐 Personal Data Classification<br/>🚫 Data Loss Prevention (DLP)<br/>📊 Access Logging & Monitoring<br/>🔒 Data Masking in Non-Prod<br/>📋 Consent Management]
        end
        
        subgraph "🔍 Security Monitoring"
            SIEM[📊 SIEM Integration<br/>🚨 Real-time Threat Detection<br/>🔍 Security Event Correlation<br/>📊 Behavioral Analytics<br/>🎯 Anomaly Detection<br/>📋 Incident Response Automation]
            
            VULNERABILITY[🛡️ Vulnerability Management<br/>🔍 Automated Security Scanning<br/>📊 Dependency Vulnerability Tracking<br/>🔄 Patch Management Process<br/>📋 Security Assessment Reports<br/>🎯 Risk Prioritization]
            
            AUDIT_LOG[📝 Audit Logging<br/>🔍 Comprehensive Activity Tracking<br/>📊 User Action Audit Trail<br/>🔒 Tamper-proof Log Storage<br/>📋 Compliance Reporting<br/>⏰ Long-term Log Retention]
        end
        
        subgraph "🛡️ Network Security"
            FIREWALL[🔥 Network Firewall<br/>🚧 Traffic Filtering Rules<br/>🔍 Deep Packet Inspection<br/>🌐 Network Segmentation<br/>🚫 Intrusion Prevention (IPS)<br/>📊 Network Traffic Analysis]
            
            WAF[🛡️ Web Application Firewall<br/>🚨 OWASP Top 10 Protection<br/>🔍 SQL Injection Prevention<br/>⚡ XSS Attack Mitigation<br/>🚫 Bot Protection<br/>📊 Attack Pattern Analysis]
            
            VPN_ACCESS[🔒 Secure Remote Access<br/>🌐 VPN Gateway<br/>🔑 Certificate-based Authentication<br/>🏢 Zero Trust Network Access<br/>📱 Device Compliance Checking<br/>📊 Access Session Monitoring]
        end
    end
    
    subgraph "♿ WCAG Compliance Framework"
        subgraph "📋 Compliance Standards"
            WCAG_STANDARDS[♿ WCAG 2.2 Level AA<br/>📋 Complete Guideline Coverage<br/>🔍 Automated Testing Integration<br/>👥 Manual Testing Protocols<br/>📊 Compliance Scoring System<br/>📈 Progress Tracking Dashboard]
            
            SECTION_508[🏛️ Section 508 Compliance<br/>🇺🇸 US Federal Accessibility Standards<br/>📋 Government Compliance Requirements<br/>🔍 Accessibility Audit Framework<br/>📊 Compliance Reporting Tools<br/>📈 Remediation Tracking]
            
            ADA_COMPLIANCE[⚖️ ADA Compliance<br/>🏢 Americans with Disabilities Act<br/>📋 Legal Risk Assessment<br/>🔍 Accessibility Legal Framework<br/>📊 Compliance Documentation<br/>⚖️ Legal Defense Preparation]
        end
        
        subgraph "🔍 Testing & Validation"
            AUTO_TESTING[🤖 Automated Testing<br/>⚙️ axe-core Integration<br/>🔍 Continuous Accessibility Scanning<br/>📊 Real-time Issue Detection<br/>📈 Accessibility Metrics Dashboard<br/>🚨 Compliance Alert System]
            
            MANUAL_TESTING[👥 Manual Testing<br/>🎭 Screen Reader Testing<br/>⌨️ Keyboard Navigation Validation<br/>🎨 Color Contrast Analysis<br/>👤 User Experience Testing<br/>📋 Accessibility Expert Review]
            
            USER_TESTING[👤 User Testing<br/>♿ Disability Community Testing<br/>📊 Assistive Technology Validation<br/>🎯 Real-world Usage Scenarios<br/>📈 User Feedback Collection<br/>💡 Accessibility Improvement Insights]
        end
        
        subgraph "📊 Compliance Reporting"
            VPAT_REPORTS[📄 VPAT Documentation<br/>📋 Voluntary Product Accessibility Template<br/>📊 Detailed Conformance Reports<br/>🔍 Gap Analysis Documentation<br/>📈 Accessibility Roadmap<br/>⏰ Regular Update Schedule]
            
            AUDIT_REPORTS[📊 Accessibility Audit Reports<br/>🔍 Comprehensive Issue Analysis<br/>📈 Trend Analysis & Progress Tracking<br/>🎯 Prioritized Remediation Plans<br/>📋 Executive Summary Reports<br/>📊 ROI & Impact Analysis]
            
            CERT_TRACKING[🏆 Certification Tracking<br/>📜 Accessibility Certifications<br/>📊 Compliance Score Monitoring<br/>📈 Improvement Progress Tracking<br/>🎯 Goal Setting & Achievement<br/>📋 Stakeholder Communication]
        end
    end
    
    subgraph "🔄 DevSecOps Integration"
        SECURITY_PIPELINE[🔐 Security Pipeline<br/>🔍 Static Application Security Testing (SAST)<br/>🔄 Dynamic Application Security Testing (DAST)<br/>📦 Container Security Scanning<br/>📋 Infrastructure as Code Security<br/>🚨 Security Gate Enforcement]
        
        SECRET_MGMT[🔑 Secret Management<br/>🔒 Centralized Secret Storage<br/>🔄 Automatic Secret Rotation<br/>📊 Secret Usage Auditing<br/>🚫 Secret Leak Detection<br/>📋 Compliance Secret Policies]
        
        COMPLIANCE_AUTO[⚙️ Compliance Automation<br/>📋 Automated Compliance Checks<br/>📊 Continuous Compliance Monitoring<br/>🚨 Compliance Drift Detection<br/>📈 Compliance Metrics Dashboard<br/>📄 Automated Report Generation]
    end

    %% Security Flow
    AUTH_GATEWAY --> API_SECURITY
    OAUTH --> AUTH_GATEWAY
    
    ENCRYPTION --> DATA_PRIVACY
    DATA_PRIVACY --> PII_PROTECTION
    
    SIEM --> VULNERABILITY
    VULNERABILITY --> AUDIT_LOG
    
    FIREWALL --> WAF
    WAF --> VPN_ACCESS
    
    %% Compliance Flow
    WCAG_STANDARDS --> AUTO_TESTING
    SECTION_508 --> MANUAL_TESTING
    ADA_COMPLIANCE --> USER_TESTING
    
    AUTO_TESTING --> VPAT_REPORTS
    MANUAL_TESTING --> AUDIT_REPORTS
    USER_TESTING --> CERT_TRACKING
    
    %% DevSecOps Integration
    SECURITY_PIPELINE -.-> VULNERABILITY
    SECRET_MGMT -.-> ENCRYPTION
    COMPLIANCE_AUTO -.-> AUDIT_LOG
    
    %% Cross-cutting Concerns
    AUDIT_LOG -.-> VPAT_REPORTS
    SIEM -.-> COMPLIANCE_AUTO
    API_SECURITY -.-> AUTO_TESTING

    classDef security fill:#ffebee,stroke:#c62828,stroke-width:2px
    classDef compliance fill:#e8f5e8,stroke:#2e7d32,stroke-width:2px
    classDef automation fill:#e3f2fd,stroke:#1565c0,stroke-width:2px
    classDef monitoring fill:#fff3e0,stroke:#ef6c00,stroke-width:2px

    class AUTH_GATEWAY,OAUTH,API_SECURITY,ENCRYPTION,DATA_PRIVACY,PII_PROTECTION,FIREWALL,WAF,VPN_ACCESS security
    class WCAG_STANDARDS,SECTION_508,ADA_COMPLIANCE,AUTO_TESTING,MANUAL_TESTING,USER_TESTING,VPAT_REPORTS,AUDIT_REPORTS,CERT_TRACKING compliance
    class SECURITY_PIPELINE,SECRET_MGMT,COMPLIANCE_AUTO automation
    class SIEM,VULNERABILITY,AUDIT_LOG monitoring
```

---

## 📊 **Resumen Técnico de la Arquitectura**

### **🎯 Proyectos del Ecosistema:**

| Proyecto | Propósito | Tecnologías | Puerto | Estado |
|----------|-----------|-------------|---------|---------|
| **accessibility-ui** | Frontend React | React 19 + TypeScript + Material-UI | 3000 | ✅ Activo |
| **accessibility-gw** | API Gateway | Node.js + Express + Load Balancer | 8080 | ✅ Activo |
| **accessibility-mw** | Middleware | Node.js + Business Logic | 3001 | ✅ Activo |
| **accessibility-ms-analysis** | Análisis | axe-core + Equal Access | 8081 | ✅ Activo |
| **accessibility-ms-reports** | Reportes | PDF + Analytics | 8083 | ✅ Activo |
| **accessibility-ms-users** | Usuarios | Auth + Profiles | 8082 | ✅ Activo |

### **🚀 Características Destacadas:**

- **🧠 IA Integrada**: Interpretación inteligente con OpenAI GPT-4
- **♿ WCAG 2.2 AA**: Compliance completo automatizado
- **🐳 Containerized**: Docker + Kubernetes ready
- **📊 Observable**: Prometheus + Grafana + ELK
- **🔒 Secure**: JWT + OAuth + Encryption
- **⚡ Performance**: Cache Redis + CDN + Load Balancing
- **🔄 CI/CD**: GitHub Actions + Quality Gates
- **📈 Scalable**: Microservices + Auto-scaling

### **🎯 Métricas de Calidad:**

```
✅ Test Coverage: 85%+
✅ Performance: P95 < 100ms
✅ Uptime: 99.9% SLA
✅ Security: OWASP Top 10 Protected
✅ Accessibility: WCAG 2.2 AA Compliant
✅ CI/CD: 15+ Quality Gates
```

---

## 📞 **Contacto y Soporte**

- **📧 Email**: [soporte-accesibilidad@empresa.com](mailto:soporte-accesibilidad@empresa.com)
- **💬 Slack**: `#accessibility-team`
- **📋 Issues**: [GitHub Issues](https://github.com/empresa/accessibility-ecosystem/issues)
- **📚 Docs**: [Confluence](https://empresa.atlassian.net/wiki/spaces/ACC)

---

**📝 Documento generado automáticamente el 10 de septiembre de 2025**
**🔄 Última actualización: Pipeline CI/CD**
