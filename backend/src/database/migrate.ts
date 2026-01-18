import { pool } from './connection';

const createTables = async () => {
  const client = await pool.connect();
  
  try {
    await client.query('BEGIN');

    // Tabela de usuários
    await client.query(`
      CREATE TABLE IF NOT EXISTS usuarios (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        nome VARCHAR(255) NOT NULL,
        email VARCHAR(255) UNIQUE NOT NULL,
        senha VARCHAR(255) NOT NULL,
        tipo VARCHAR(20) NOT NULL CHECK (tipo IN ('admin', 'funcionario')),
        departamento VARCHAR(100),
        cargo VARCHAR(100) NOT NULL,
        taxa_hora_extra DECIMAL(10, 2),
        ativo BOOLEAN DEFAULT true,
        criado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        atualizado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Tabela de escalas
    await client.query(`
      CREATE TABLE IF NOT EXISTS escalas (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        funcionario_id UUID NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
        data DATE NOT NULL,
        horario_inicio TIME NOT NULL,
        horario_fim TIME NOT NULL,
        tipo VARCHAR(20) NOT NULL CHECK (tipo IN ('normal', 'extra')),
        local VARCHAR(255),
        atividade TEXT,
        status VARCHAR(20) NOT NULL CHECK (status IN ('pendente', 'confirmada', 'cancelada')) DEFAULT 'pendente',
        criado_por UUID NOT NULL REFERENCES usuarios(id),
        criado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        atualizado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        UNIQUE(funcionario_id, data, horario_inicio)
      )
    `);

    // Tabela de horas extras
    await client.query(`
      CREATE TABLE IF NOT EXISTS horas_extras (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        funcionario_id UUID NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
        data DATE NOT NULL,
        horas DECIMAL(5, 2) NOT NULL,
        tipo VARCHAR(20) NOT NULL CHECK (tipo IN ('diurna', 'noturna', 'feriado')),
        motivo TEXT NOT NULL,
        status VARCHAR(20) NOT NULL CHECK (status IN ('pendente', 'aprovada', 'recusada', 'paga')) DEFAULT 'pendente',
        valor DECIMAL(10, 2),
        aprovado_por UUID REFERENCES usuarios(id),
        aprovado_em TIMESTAMP,
        criado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        atualizado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Tabela de registros de ponto
    await client.query(`
      CREATE TABLE IF NOT EXISTS registros_ponto (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        funcionario_id UUID NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
        data DATE NOT NULL,
        entrada TIMESTAMP NOT NULL,
        saida TIMESTAMP,
        horas_trabalhadas DECIMAL(5, 2) DEFAULT 0,
        horas_extras DECIMAL(5, 2) DEFAULT 0,
        observacoes TEXT,
        criado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        atualizado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        UNIQUE(funcionario_id, data)
      )
    `);

    // Índices para melhor performance
    await client.query(`
      CREATE INDEX IF NOT EXISTS idx_escalas_funcionario_data 
      ON escalas(funcionario_id, data)
    `);

    await client.query(`
      CREATE INDEX IF NOT EXISTS idx_horas_extras_funcionario_data 
      ON horas_extras(funcionario_id, data)
    `);

    await client.query(`
      CREATE INDEX IF NOT EXISTS idx_registros_ponto_funcionario_data 
      ON registros_ponto(funcionario_id, data)
    `);

    await client.query(`
      CREATE INDEX IF NOT EXISTS idx_usuarios_email 
      ON usuarios(email)
    `);

    await client.query('COMMIT');
    console.log('✅ Database tables created successfully');
  } catch (error) {
    await client.query('ROLLBACK');
    console.error('❌ Error creating tables:', error);
    throw error;
  } finally {
    client.release();
  }
};

// Run migrations
createTables()
  .then(() => {
    console.log('Migration completed');
    process.exit(0);
  })
  .catch((error) => {
    console.error('Migration failed:', error);
    process.exit(1);
  });

