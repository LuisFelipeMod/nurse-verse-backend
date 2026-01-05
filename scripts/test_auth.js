const BASE_URL = 'http://localhost:3000/api/auth';

const runTests = async () => {
    try {
        console.log('🔄 Iniciando testes de autenticação...');

        // 1. Registrar usuário
        console.log('\n📝 Testando Registro...');
        const email = `test${Date.now()}@example.com`;
        const password = 'password123';

        let registerSuccess = false;
        try {
            const response = await fetch(`${BASE_URL}/register`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    nome: 'Test User',
                    email: email,
                    senha: password,
                    cargo: 'enfermeiro'
                })
            });
            const data = await response.json();
            if (response.ok) {
                console.log('✅ Registro com sucesso:', data.success || 'OK');
                registerSuccess = true;
            } else {
                console.error('❌ Falha no Registro:', data);
            }
        } catch (e) {
            console.error('❌ Erro de conexão no Registro:', e.message);
        }

        // 2. Login (Sucesso)
        console.log('\n🔑 Testando Login (Correto)...');
        let token;
        try {
            const response = await fetch(`${BASE_URL}/login`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    email: email,
                    senha: password
                })
            });
            const data = await response.json();

            if (response.ok) {
                console.log('✅ Login com sucesso');
                token = data.token;
            } else {
                console.error('❌ Falha no Login:', data);
                process.exit(1);
            }
        } catch (e) {
            console.error('❌ Erro de conexão no Login:', e.message);
            process.exit(1);
        }

        // 3. Login (Senha incorreta)
        console.log('\n🔒 Testando Login (Senha Incorreta)...');
        try {
            const response = await fetch(`${BASE_URL}/login`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    email: email,
                    senha: 'wrongpassword'
                })
            });

            if (response.status === 401) {
                console.log('✅ Login bloqueado corretamente (401)');
            } else {
                console.error('❌ Erro inesperado:', response.status);
            }
        } catch (e) {
            console.error('❌ Erro de conexão:', e.message);
        }

        // 4. Rota Protegida (/me)
        console.log('\n🛡️  Testando Rota Protegida (/me)...');
        try {
            const response = await fetch(`${BASE_URL}/me`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            const data = await response.json();

            if (response.ok) {
                console.log('✅ Acesso autorizado:', data.email);
            } else {
                console.error('❌ Falha no acesso protegido:', data);
            }
        } catch (e) {
            console.error('❌ Erro de conexão:', e.message);
        }

        console.log('\n🎉 Testes concluídos!');

    } catch (error) {
        console.error('❌ Erro fatal nos testes:', error.message);
    }
};

runTests();
