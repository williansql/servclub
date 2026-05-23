import {
  AngularNodeAppEngine,
  createNodeRequestHandler,
  isMainModule,
  writeResponseToNodeResponse,
} from '@angular/ssr/node';
import express from 'express';
import {join} from 'node:path';

const browserDistFolder = join(import.meta.dirname, '../browser');

const app = express();
app.use(express.json());

import { writeFileSync, readFileSync, existsSync } from 'node:fs';

const dbPath = join(process.cwd(), 'db.json');

interface DBUser {
  id: string;
  nome: string;
  email: string;
  password?: string;
  cpf?: string;
  cnpj?: string;
  tipo_usuario: 'CLIENT' | 'BUSINESS';
  status: string;
}

interface DBCoupon {
  id: string;
  titulo: string;
  descricao: string;
  valor_desconto: number;
  tipo_desconto: 'PERCENTUAL' | 'VALOR_FIXO';
  negocio_id: string;
  economia_reais: number;
}

interface DBUserCoupon {
  id: string;
  usuario_id: string;
  cupom_id: string;
  codigo_gerado: string;
  status: 'GERADO' | 'UTILIZADO' | 'EXPIRADO';
  data_geracao: string;
}

interface DB {
  users: DBUser[];
  coupons: DBCoupon[];
  user_coupons: DBUserCoupon[];
}

const initialDb: DB = {
  users: [
    {
      id: 'usr_1',
      nome: 'João Silva (Servidor)',
      email: 'servidor@clube.com',
      password: '123456',
      cpf: '123.456.789-00',
      tipo_usuario: 'CLIENT',
      status: 'ATIVO'
    },
    {
      id: 'usr_2',
      nome: 'Supermercado Alfa (Estabelecimento)',
      email: 'estabelecimento@clube.com',
      password: '123456',
      cnpj: '12.345.678/0001-99',
      tipo_usuario: 'BUSINESS',
      status: 'ATIVO'
    }
  ],
  coupons: [
    {
      id: 'c1',
      titulo: '50% OFF no Almoço',
      descricao: 'Desconto exclusivo para o prato do dia no Restaurante Sabor Real.',
      valor_desconto: 50,
      tipo_desconto: 'PERCENTUAL',
      negocio_id: 'usr_2',
      economia_reais: 25.00
    },
    {
      id: 'c2',
      titulo: 'R$ 20 de Desconto',
      descricao: 'Válido para compras acima de R$ 100 na Farmácia Bem Estar.',
      valor_desconto: 20,
      tipo_desconto: 'VALOR_FIXO',
      negocio_id: 'usr_2',
      economia_reais: 20.00
    },
    {
      id: 'c3',
      titulo: 'Musculação: 30% OFF',
      descricao: 'Mensalidade com desconto para novos alunos na Academia Impacto.',
      valor_desconto: 30,
      tipo_desconto: 'PERCENTUAL',
      negocio_id: 'usr_2',
      economia_reais: 45.00
    },
    {
      id: 'c4',
      titulo: 'R$ 15 OFF em Pet Shop',
      descricao: 'Desconto em banho e tosa para pets de qualquer tamanho.',
      valor_desconto: 15,
      tipo_desconto: 'VALOR_FIXO',
      negocio_id: 'usr_2',
      economia_reais: 15.00
    },
    {
      id: 'c5',
      titulo: '15% de Desconto na Livraria',
      descricao: 'Para todos os livros de ficção e biografia.',
      valor_desconto: 15,
      tipo_desconto: 'PERCENTUAL',
      negocio_id: 'usr_2',
      economia_reais: 18.00
    }
  ],
  user_coupons: [
    {
      id: 'uc_init_1',
      usuario_id: 'usr_1',
      cupom_id: 'c2',
      codigo_gerado: 'SAVE20',
      status: 'UTILIZADO',
      data_geracao: new Date(Date.now() - 2 * 86400000).toISOString()
    },
    {
      id: 'uc_init_2',
      usuario_id: 'usr_1',
      cupom_id: 'c1',
      codigo_gerado: 'LUNCH50',
      status: 'GERADO',
      data_geracao: new Date().toISOString()
    }
  ]
};

function readDb(): DB {
  if (!existsSync(dbPath)) {
    writeFileSync(dbPath, JSON.stringify(initialDb, null, 2), 'utf-8');
    return initialDb;
  }
  try {
    const data = readFileSync(dbPath, 'utf-8');
    return JSON.parse(data) as DB;
  } catch (err) {
    console.error('Error reading db.json, returning default database layout', err);
    return initialDb;
  }
}

function writeDb(data: DB) {
  try {
    writeFileSync(dbPath, JSON.stringify(data, null, 2), 'utf-8');
  } catch (err) {
    console.error('Error writing to db.json', err);
  }
}

const angularApp = new AngularNodeAppEngine();

// API Endpoints: Auth, Coupons, and Claims

app.post('/api/auth/login', (req, res) => {
  const { email, password, role } = req.body;
  const db = readDb();
  let found = db.users.find((u: DBUser) => u.email.toLowerCase() === email.toLowerCase());
  
  if (!found) {
    // Falls back to auto-creating new user, consistent with original behavior so users can experiment easily
    const finalRole: 'BUSINESS' | 'CLIENT' = role || (email.includes('empresa') ? 'BUSINESS' : 'CLIENT');
    found = {
      id: 'usr_' + Math.random().toString(36).substring(2, 9),
      nome: finalRole === 'BUSINESS' ? 'Estabelecimento Parceiro' : 'Servidor Público',
      email: email,
      password: password || '123456',
      tipo_usuario: finalRole,
      status: 'ATIVO'
    };
    db.users.push(found);
    writeDb(db);
  }

  // Deletes password for security before sending response
  const profile = { ...found };
  delete profile.password;
  res.json(profile);
});

app.post('/api/auth/register', (req, res) => {
  const data = req.body;
  const db = readDb();
  
  const isBusiness = data.tipo_usuario === 'BUSINESS';
  const newUser: DBUser = {
    id: 'usr_' + Math.random().toString(36).substring(2, 9),
    nome: isBusiness ? (data.nome_fantasia || 'Novo Estabelecimento') : (data.nome_completo || 'Novo Servidor Público'),
    email: data.email || '',
    password: data.senha || '123456',
    cpf: data.cpf,
    cnpj: data.cnpj,
    tipo_usuario: isBusiness ? 'BUSINESS' : 'CLIENT',
    status: 'ATIVO'
  };

  db.users.push(newUser);
  writeDb(db);

  const profile = { ...newUser };
  delete profile.password;
  res.json(profile);
});

app.get('/api/coupons', (req, res) => {
  const db = readDb();
  res.json(db.coupons);
});

app.post('/api/coupons', (req, res) => {
  const body = req.body;
  const db = readDb();
  
  const newCoupon: DBCoupon = {
    id: 'c_' + Math.random().toString(36).substring(2, 7),
    titulo: body.titulo || 'Novo Cupom',
    descricao: body.descricao || '',
    valor_desconto: Number(body.valor_desconto) || 0,
    tipo_desconto: body.tipo_desconto || 'PERCENTUAL',
    negocio_id: body.negocio_id || 'usr_2',
    economia_reais: Number(body.economia_reais) || Number(body.valor_desconto) || 12,
  };

  db.coupons.push(newCoupon);
  writeDb(db);
  res.status(201).json(newCoupon);
});

app.get('/api/user-coupons', (req, res) => {
  const db = readDb();
  const userId = req.query['usuario_id'] as string | undefined;
  
  let claims = db.user_coupons;
  if (userId) {
    claims = claims.filter((uc: DBUserCoupon) => uc.usuario_id === userId);
  }

  // Inject actual coupon details to each user-coupon object
  const mapped = claims.map((uc: DBUserCoupon) => {
    const coupon = db.coupons.find((c: DBCoupon) => c.id === uc.cupom_id);
    return {
      ...uc,
      coupon_details: coupon
    };
  });

  res.json(mapped);
});

app.post('/api/user-coupons', (req, res) => {
  const { cupom_id, usuario_id } = req.body;
  const db = readDb();

  const coupon = db.coupons.find((c: DBCoupon) => c.id === cupom_id);
  if (!coupon) {
    return res.status(404).json({ error: 'Cupom não cadastrado' });
  }

  const newClaim: DBUserCoupon = {
    id: 'uc_' + Math.random().toString(36).substring(2, 9),
    usuario_id: (usuario_id as string) || 'usr_1',
    cupom_id: cupom_id as string,
    codigo_gerado: Math.random().toString(36).substring(2, 8).toUpperCase(),
    status: 'GERADO',
    data_geracao: new Date().toISOString()
  };

  db.user_coupons.unshift(newClaim);
  writeDb(db);

  return res.status(201).json({
    ...newClaim,
    coupon_details: coupon
  });
});

app.post('/api/user-coupons/:id/use', (req, res) => {
  const db = readDb();
  const uc = db.user_coupons.find((x: DBUserCoupon) => x.id === req.params.id);
  
  if (uc) {
    uc.status = 'UTILIZADO';
    writeDb(db);
    
    // Return decorated
    const coupon = db.coupons.find((c: DBCoupon) => c.id === uc.cupom_id);
    res.json({
      success: true,
      userCoupon: {
        ...uc,
        coupon_details: coupon
      }
    });
  } else {
    res.status(404).json({ error: 'Resgate de cupom não localizado' });
  }
});

app.post('/api/user-coupons/:id/validate', (req, res) => {
  const db = readDb();
  const uc = db.user_coupons.find((x: DBUserCoupon) => x.id === req.params.id);
  
  if (uc) {
    uc.status = 'UTILIZADO';
    writeDb(db);
    
    const coupon = db.coupons.find((c: DBCoupon) => c.id === uc.cupom_id);
    res.json({
      success: true,
      userCoupon: {
        ...uc,
        coupon_details: coupon
      }
    });
  } else {
    res.status(404).json({ error: 'Resgate de cupom não localizado' });
  }
});

/**
 * Example Express Rest API endpoints can be defined here.
 * Uncomment and define endpoints as necessary.
 *
 * Example:
 * ```ts
 * app.get('/api/{*splat}', (req, res) => {
 *   // Handle API request
 * });
 * ```
 */

/**
 * Serve static files from /browser
 */
app.use(
  express.static(browserDistFolder, {
    maxAge: '1y',
    index: false,
    redirect: false,
  }),
);

/**
 * Handle all other requests by rendering the Angular application.
 */
app.use((req, res, next) => {
  angularApp
    .handle(req)
    .then((response) =>
      response ? writeResponseToNodeResponse(response, res) : next(),
    )
    .catch(next);
});

/**
 * Start the server if this module is the main entry point, or it is ran via PM2.
 * The server listens on the port defined by the `PORT` environment variable, or defaults to 4000.
 */
if (isMainModule(import.meta.url) || process.env['pm_id']) {
  const port = process.env['PORT'] || 4000;
  app.listen(port, (error) => {
    if (error) {
      throw error;
    }

    console.log(`Node Express server listening on http://localhost:${port}`);
  });
}

/**
 * Request handler used by the Angular CLI (for dev-server and during build) or Firebase Cloud Functions.
 */
export const reqHandler = createNodeRequestHandler(app);
