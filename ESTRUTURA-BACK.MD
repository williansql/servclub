# Estrutura do Backend - Clube de Cupons (Spring Boot)

Recomendações de arquitetura para a implementação do backend em Java com Spring Boot.

## Requisitos de API

### 1. Autenticação (Auth Controller)
- `POST /api/auth/login`: Autenticação e retorno de JWT.
- `POST /api/auth/register`: Cadastro de novos usuários (Público ou Privado).

### 2. Usuários (User Controller)
- `GET /api/users/profile`: Retorna dados do usuário logado.
- `PUT /api/users/profile`: Atualiza dados do perfil.

### 3. Estabelecimentos (Business Controller)
- `GET /api/businesses`: Listagem de estabelecimentos parceiros.
- `GET /api/businesses/{id}`: Detalhes de um estabelecimento.
- `POST /api/businesses`: Criação de perfil empresarial (para usuários PRIVADOS).

### 4. Cupons (Coupon Controller)
- `GET /api/coupons`: Listar cupons disponíveis.
- `POST /api/coupons`: Criar novo cupom (apenas para Estabelecimentos).
- `POST /api/coupons/redeem`: Resgatar cupom (para Usuários).
- `PATCH /api/coupons/validate`: Validar cupom via código/QR Code (para Estabelecimentos).

## Modelagem de Dados (Entidades)

- **User**: `id`, `name`, `email`, `password`, `cpf/cnpj`, `role` (USER_PUBLIC, USER_BUSINESS).
- **Business**: `id`, `owner_id`, `name`, `category`, `address`, `description`.
- **Coupon**: `id`, `business_id`, `title`, `description`, `discount_value`, `expiration_date`.
- **UserCoupon**: `id`, `user_id`, `coupon_id`, `code`, `status` (ACTIVE, USED, EXPIRED).

## Tecnologias Recomendadas
- **Spring Security + JWT**
- **Spring Data JPA (PostgreSQL/MySQL)**
- **Lombok**
- **MapStruct (para DTOs)**
- **Swagger/OpenAPI (Documentação)**
