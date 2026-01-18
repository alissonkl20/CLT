import { pool } from './connection';
import bcrypt from 'bcryptjs';

const seedDatabase = async () => {
  const client = await pool.connect();
  
  try {
    await client.query('BEGIN');

    // Criar usuário admin padrão
    const adminPassword = await bcrypt.hash('admin123', 10);
    const funcionarioPassword = await bcrypt.hash('func123', 10);

    const adminResult = await client.query(`
      INSERT INTO usuarios (nome, email, senha, tipo, cargo, departamento)
      VALUES ($1, $2, $3, $4, $5, $6)
      ON CONFLICT (email) DO NOTHING
      RETURNING id, email
    `, ['Administrador', 'admin@escala.com', adminPassword, 'admin', 'Administrador', 'TI']);

    const funcionarioResult = await client.query(`
      INSERT INTO usuarios (nome, email, senha, tipo, cargo, departamento, taxa_hora_extra)
      VALUES ($1, $2, $3, $4, $5, $6, $7)
      ON CONFLICT (email) DO NOTHING
      RETURNING id, email
    `, ['João Silva', 'joao@escala.com', funcionarioPassword, 'funcionario', 'Operador', 'Produção', 25.50]);

    await client.query('COMMIT');
    
    console.log('✅ Database seeded successfully');
    console.log('📧 Admin: admin@escala.com / admin123');
    console.log('📧 Funcionário: joao@escala.com / func123');
  } catch (error) {
    await client.query('ROLLBACK');
    console.error('❌ Error seeding database:', error);
    throw error;
  } finally {
    client.release();
  }
};

// Run seed
seedDatabase()
  .then(() => {
    console.log('Seed completed');
    process.exit(0);
  })
  .catch((error) => {
    console.error('Seed failed:', error);
    process.exit(1);
  });

