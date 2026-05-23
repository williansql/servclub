# Estrutura do Frontend - Clube de Cupons

Este projeto segue uma arquitetura modular por funcionalidades (Features) e um núcleo compartilhado (Core).

## Diretórios Principais

### `src/app/core`
Contém as funcionalidades transversais à aplicação que não dependem de uma feature específica.
- `auth/`: Lógica de autenticação (Service, Guard, Interceptor).
- `services/`: Serviços globais compartilhados.
- `models/`: Interfaces e modelos globais.

### `src/app/features`
Cada funcionalidade principal reside em sua própria pasta, contendo tudo o que é necessário para sua execução.
- `nome-da-feature/`
  - `component.ts`: Lógica do componente principal.
  - `component.html`: Template HTML.
  - `component.css`: Estilização específica.
  - `service/`: Serviço específico da funcionalidade para chamadas de API/Mock.
  - `models/`: Modelos de dados específicos.
  - `dto/`: Objetos de transferência de dados (Data Transfer Objects).
  - `page/`: Componentes de página que organizam sub-componentes.
  - `route/`: Arquivos de rotas específicos da feature.

## Padrões Adotados

- **RxJS:** Gerenciamento de estado e fluxos de dados assíncronos.
- **Mock Data:** O projeto está configurado para simular respostas de API, facilitando o desenvolvimento frontend paralelo ao backend.
- **Tailwind CSS:** Estilização baseada em utilitários.
- **Sem Signals (por padrão):** O projeto prioriza o uso de RxJS para reatividade, embora a estrutura esteja preparada para Signals.

## Fluxo de Autenticação
O `AuthService` permite login com qualquer credencial (Mock), diferenciando o fluxo entre **Usuário (Público)** e **Estabelecimento (Privado)**.
